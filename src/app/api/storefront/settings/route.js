import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
export async function GET(){try{const settings=await prisma.storeSetting.findUnique({where:{id:'store'},select:{currency:true,shippingCharge:true,expressShippingCharge:true,freeShippingThreshold:true,taxRate:true}});return NextResponse.json({settings});}catch{return NextResponse.json({settings:null,unconfigured:true});}}
