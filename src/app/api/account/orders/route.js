import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';
export async function GET(request){const token=request.cookies.get('elora_session')?.value;const session=token?await verifySession(token):null;if(!session?.sub)return NextResponse.json({error:'Please sign in.'},{status:401});try{const items=await prisma.order.findMany({where:{userId:session.sub},include:{items:true,payments:true},orderBy:{createdAt:'desc'}});return NextResponse.json({items});}catch{return NextResponse.json({error:'Order history unavailable.'},{status:503});}}
