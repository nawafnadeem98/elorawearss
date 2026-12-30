import { NextResponse } from 'next/server';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';
import { expandPreviewCart, readPreviewCart, writePreviewCookie } from '@/lib/preview-cart';
import { findPreviewVariant } from '@/lib/preview-catalog';

async function cartOwner(request){
  const token=request.cookies.get('elora_session')?.value;
  const session=token?await verifySession(token):null;
  if(session?.sub&&session.sub!=='bootstrap-admin')return {userId:session.sub};
  return {guestToken:request.cookies.get('elora_guest_cart')?.value||randomUUID(),guest:true};
}

export async function GET(request){
  if(!process.env.DATABASE_URL){const cart=expandPreviewCart(await readPreviewCart(request));return NextResponse.json({items:cart,count:cart.reduce((sum,item)=>sum+item.quantity,0),preview:true});}
  const owner=await cartOwner(request);
  try{
    const cart=await prisma.cart.findUnique({where:owner.userId?{userId:owner.userId}:{guestToken:owner.guestToken},include:{items:{include:{variant:{include:{product:{include:{images:{orderBy:{position:'asc'},take:1},category:true}},inventory:true}}}}}});
    const items=(cart?.items||[]).map(item=>({...item,product:item.variant.product,unitPrice:Number(item.variant.product.salePrice||item.variant.product.basePrice)+Number(item.variant.priceAdjustment||0)}));
    const response=NextResponse.json({items,count:items.reduce((sum,item)=>sum+item.quantity,0)});
    if(owner.guest)response.cookies.set('elora_guest_cart',owner.guestToken,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',maxAge:60*60*24*30});
    return response;
  }catch{return NextResponse.json({items:[],count:0,unconfigured:!process.env.DATABASE_URL},{status:200});}
}

export async function POST(request){
  const parsed=z.object({variantId:z.string().min(1),quantity:z.coerce.number().int().min(1).max(20).default(1),prescription:z.object({lensType:z.string(),rightSPH:z.string(),rightCYL:z.string().optional(),rightAXIS:z.string().optional(),leftSPH:z.string(),leftCYL:z.string().optional(),leftAXIS:z.string().optional(),pd:z.string()}).optional()}).safeParse(await request.json().catch(()=>null));
  if(!parsed.success)return NextResponse.json({error:'Invalid cart item.'},{status:400});
  if(!process.env.DATABASE_URL){
    const found=findPreviewVariant(parsed.data.variantId);if(!found)return NextResponse.json({error:'That sample selection was not found.'},{status:404});
    const cart=await readPreviewCart(request);const existing=cart.find(item=>item.variantId===parsed.data.variantId);const quantity=(existing?.quantity||0)+parsed.data.quantity;
    if(quantity>5)return NextResponse.json({error:'Preview bag quantity is limited to five per variant.'},{status:409});
    const item={id:existing?.id||`preview-cart-${parsed.data.variantId}`,variantId:parsed.data.variantId,quantity};
    const next=existing?cart.map(value=>value.variantId===item.variantId?item:value):[...cart,item];
    const response=NextResponse.json({ok:true,count:next.reduce((sum,value)=>sum+value.quantity,0),preview:true});
    return writePreviewCookie(response,next);
  }
  const owner=await cartOwner(request);
  try{
    const variant=await prisma.productVariant.findUnique({where:{id:parsed.data.variantId},include:{inventory:true}});
    if(!variant||!variant.inventory)return NextResponse.json({error:'This selection is unavailable.'},{status:409});
    const cart=await prisma.cart.upsert({where:owner.userId?{userId:owner.userId}:{guestToken:owner.guestToken},update:{},create:owner.userId?{userId:owner.userId}:{guestToken:owner.guestToken}});
    const existing=await prisma.cartItem.findUnique({where:{cartId_variantId:{cartId:cart.id,variantId:variant.id}}});
    const nextQuantity=(existing?.quantity||0)+parsed.data.quantity;
    if(variant.inventory.quantity<nextQuantity)return NextResponse.json({error:'Requested quantity exceeds available stock.'},{status:409});
    await prisma.cartItem.upsert({where:{cartId_variantId:{cartId:cart.id,variantId:variant.id}},update:{quantity:nextQuantity,prescription:parsed.data.prescription},create:{cartId:cart.id,variantId:variant.id,quantity:parsed.data.quantity,prescription:parsed.data.prescription}});
    const response=NextResponse.json({ok:true,count:(await prisma.cartItem.aggregate({where:{cartId:cart.id},_sum:{quantity:true}}))._sum.quantity||0});
    if(owner.guest)response.cookies.set('elora_guest_cart',owner.guestToken,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',maxAge:60*60*24*30});
    return response;
  }catch(error){console.error(error);return NextResponse.json({error:'Cart update failed.'},{status:503});}
}

export async function PATCH(request){
  const parsed=z.object({cartItemId:z.string().min(1),quantity:z.coerce.number().int().min(1).max(20)}).safeParse(await request.json().catch(()=>null));
  if(!parsed.success)return NextResponse.json({error:'Quantity must be between 1 and 20.'},{status:400});
  if(!process.env.DATABASE_URL){const cart=await readPreviewCart(request);const item=cart.find(value=>value.id===parsed.data.cartItemId);if(!item)return NextResponse.json({error:'Cart item was not found.'},{status:404});if(parsed.data.quantity>5)return NextResponse.json({error:'Preview bag quantity is limited to five.'},{status:409});const next=cart.map(value=>value.id===item.id?{...value,quantity:parsed.data.quantity}:value);return writePreviewCookie(NextResponse.json({ok:true,preview:true}),next);}
  const owner=await cartOwner(request);
  try{
    const cart=await prisma.cart.findUnique({where:owner.userId?{userId:owner.userId}:{guestToken:owner.guestToken}});
    const item=await prisma.cartItem.findFirst({where:{id:parsed.data.cartItemId,cartId:cart?.id},include:{variant:{include:{inventory:true}}}});
    if(!item)return NextResponse.json({error:'Cart item was not found.'},{status:404});
    if((item.variant.inventory?.quantity||0)<parsed.data.quantity)return NextResponse.json({error:'Requested quantity exceeds available stock.'},{status:409});
    await prisma.cartItem.update({where:{id:item.id},data:{quantity:parsed.data.quantity}});
    return NextResponse.json({ok:true});
  }catch{return NextResponse.json({error:'Cart update failed.'},{status:503});}
}

export async function DELETE(request){
  const parsed=z.object({cartItemId:z.string().min(1)}).safeParse(await request.json().catch(()=>null));
  if(!parsed.success)return NextResponse.json({error:'Invalid item.'},{status:400});
  if(!process.env.DATABASE_URL){const cart=await readPreviewCart(request);const next=cart.filter(item=>item.id!==parsed.data.cartItemId);return writePreviewCookie(NextResponse.json({ok:true,preview:true}),next);}
  const owner=await cartOwner(request);
  try{const cart=await prisma.cart.findUnique({where:owner.userId?{userId:owner.userId}:{guestToken:owner.guestToken}});await prisma.cartItem.deleteMany({where:{id:parsed.data.cartItemId,cartId:cart?.id}});return NextResponse.json({ok:true});}catch{return NextResponse.json({error:'Cart update failed.'},{status:503});}
}
