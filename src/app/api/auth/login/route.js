import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { createSession } from '@/lib/auth';

const schema=z.object({email:z.string().email().transform(v=>v.toLowerCase()),password:z.string().min(1)});

export async function POST(request) {
  const parsed=schema.safeParse(await request.json().catch(()=>null));
  if(!parsed.success)return NextResponse.json({error:'Enter a valid email and password.'},{status:400});
  try {
    if (!process.env.DATABASE_URL && process.env.BOOTSTRAP_ADMIN_EMAIL && process.env.BOOTSTRAP_ADMIN_PASSWORD) {
      const isBootstrapAdmin = parsed.data.email === process.env.BOOTSTRAP_ADMIN_EMAIL.toLowerCase() && parsed.data.password === process.env.BOOTSTRAP_ADMIN_PASSWORD;
      if (!isBootstrapAdmin) return NextResponse.json({error:'Incorrect email or password.'},{status:401});
      const user={id:'bootstrap-admin',name:'ELORA Administrator',email:process.env.BOOTSTRAP_ADMIN_EMAIL.toLowerCase(),role:'SUPER_ADMIN'};
      const token=await createSession(user);
      const response=NextResponse.json({ok:true,user});
      response.cookies.set('elora_session',token,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',maxAge:60*60*24*7});
      return response;
    }

    const user=await prisma.user.findUnique({where:{email:parsed.data.email}});
    if(!user || !user.active || !(await bcrypt.compare(parsed.data.password,user.passwordHash)))return NextResponse.json({error:'Incorrect email or password.'},{status:401});
    const guestToken=request.cookies.get('elora_guest_cart')?.value;
    if(guestToken){
      const guestCart=await prisma.cart.findUnique({where:{guestToken},include:{items:true}});
      if(guestCart?.items.length){
        await prisma.$transaction(async tx=>{
          const userCart=await tx.cart.upsert({where:{userId:user.id},update:{},create:{userId:user.id}});
          for(const guestItem of guestCart.items){
            const variant=await tx.productVariant.findUnique({where:{id:guestItem.variantId},include:{inventory:true}});
            if(!variant?.inventory)continue;
            const current=await tx.cartItem.findUnique({where:{cartId_variantId:{cartId:userCart.id,variantId:guestItem.variantId}}});
            const quantity=Math.min(variant.inventory.quantity,(current?.quantity||0)+guestItem.quantity);
            if(quantity>0)await tx.cartItem.upsert({where:{cartId_variantId:{cartId:userCart.id,variantId:guestItem.variantId}},update:{quantity,prescription:current?.prescription||guestItem.prescription},create:{cartId:userCart.id,variantId:guestItem.variantId,quantity,prescription:guestItem.prescription}});
          }
          await tx.cart.delete({where:{id:guestCart.id}});
        });
      }
    }
    const token=await createSession(user);
    const response=NextResponse.json({ok:true,user:{id:user.id,name:user.name,email:user.email,role:user.role}});
    response.cookies.set('elora_session',token,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',maxAge:60*60*24*7});
    if(guestToken)response.cookies.delete('elora_guest_cart');
    return response;
  } catch(error){console.error(error);return NextResponse.json({error:'Sign-in is unavailable.'},{status:503});}
}
