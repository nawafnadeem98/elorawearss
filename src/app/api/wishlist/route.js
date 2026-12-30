import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

async function userId(request){const token=request.cookies.get('elora_session')?.value;const session=token?await verifySession(token):null;return session?.sub||null}

export async function GET(request){
  const id=await userId(request);if(!id||id==='bootstrap-admin')return NextResponse.json({items:[],requiresAuth:true});
  try{const wishlist=await prisma.wishlist.findUnique({where:{userId:id},include:{items:{include:{product:{include:{images:{orderBy:{position:'asc'},take:1},category:true}}}}}});return NextResponse.json({items:wishlist?.items||[]});}catch{return NextResponse.json({error:'Wishlist unavailable.'},{status:503});}
}

export async function POST(request){
  const id=await userId(request);if(!id)return NextResponse.json({error:'Please sign in.'},{status:401});
  const parsed=z.object({productId:z.string().min(1)}).safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:'Invalid product.'},{status:400});
  try{const wishlist=await prisma.wishlist.upsert({where:{userId:id},update:{},create:{userId:id}});await prisma.wishlistItem.upsert({where:{wishlistId_productId:{wishlistId:wishlist.id,productId:parsed.data.productId}},update:{},create:{wishlistId:wishlist.id,productId:parsed.data.productId}});return NextResponse.json({ok:true});}catch{return NextResponse.json({error:'Wishlist unavailable.'},{status:503});}
}

export async function DELETE(request){
  const id=await userId(request);if(!id||id==='bootstrap-admin')return NextResponse.json({error:'Please sign in.'},{status:401});
  const parsed=z.object({productId:z.string().min(1)}).safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:'Invalid product.'},{status:400});
  try{const wishlist=await prisma.wishlist.findUnique({where:{userId:id}});if(wishlist)await prisma.wishlistItem.deleteMany({where:{wishlistId:wishlist.id,productId:parsed.data.productId}});return NextResponse.json({ok:true});}catch{return NextResponse.json({error:'Wishlist update failed.'},{status:503});}
}
