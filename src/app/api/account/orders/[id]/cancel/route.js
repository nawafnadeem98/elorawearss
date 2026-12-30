import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

export async function POST(request,{params}){
 const token=request.cookies.get('elora_session')?.value;const session=token?await verifySession(token):null;if(!session?.sub)return NextResponse.json({error:'Please sign in.'},{status:401});
 const {id}=await params;
 try{
  const result=await prisma.$transaction(async tx=>{
   const order=await tx.order.findFirst({where:{id,userId:session.sub},include:{items:true}});
   if(!order)return {error:'Order not found.',status:404};
   if(!['PENDING','CONFIRMED'].includes(order.status))return {error:'This order can no longer be cancelled online.',status:409};
   for(const item of order.items){if(item.variantId)await tx.inventory.updateMany({where:{variantId:item.variantId},data:{quantity:{increment:item.quantity}}});}
   await tx.order.update({where:{id},data:{status:'CANCELLED'}});
   return {ok:true};
  });
  if(result.error)return NextResponse.json({error:result.error},{status:result.status});
  return NextResponse.json(result);
 }catch{return NextResponse.json({error:'Cancellation request failed.'},{status:503});}
}
