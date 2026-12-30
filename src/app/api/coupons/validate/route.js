import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

export async function POST(request){
  const parsed=z.object({code:z.string().trim().min(1).max(40),subtotal:z.coerce.number().min(0)}).safeParse(await request.json().catch(()=>null));
  if(!parsed.success)return NextResponse.json({error:'Enter a valid coupon code.'},{status:400});
  try{
    const coupon=await prisma.coupon.findUnique({where:{code:parsed.data.code.toUpperCase()}});
    if(!coupon||!coupon.active||(coupon.expiresAt&&coupon.expiresAt<=new Date())||(coupon.minimumSpend&&parsed.data.subtotal<Number(coupon.minimumSpend))||(coupon.usageLimit&&coupon.usedCount>=coupon.usageLimit))return NextResponse.json({error:'This coupon is invalid, expired or does not meet its conditions.'},{status:400});
    const discount=Math.min(parsed.data.subtotal,coupon.percentage?parsed.data.subtotal*coupon.percentage/100:Number(coupon.fixedAmount||0));
    return NextResponse.json({ok:true,code:coupon.code,discount});
  }catch{return NextResponse.json({error:'Coupon service unavailable.'},{status:503});}
}
