import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin';

export async function GET(request){if(!await requireAdmin(request))return NextResponse.json({error:'Forbidden'},{status:403});try{const items=await prisma.user.findMany({where:{role:'CUSTOMER'},include:{orders:true,addresses:true},orderBy:{createdAt:'desc'}});return NextResponse.json({items});}catch{return NextResponse.json({error:'Customers unavailable.'},{status:503});}}
export async function PATCH(request){const admin=await requireAdmin(request);if(!admin)return NextResponse.json({error:'Forbidden'},{status:403});const parsed=z.object({id:z.string().min(1),active:z.boolean()}).safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:'Invalid account update.'},{status:400});await prisma.user.update({where:{id:parsed.data.id},data:{active:parsed.data.active}});await prisma.adminActivityLog.create({data:{userId:admin.sub,action:'UPDATE_STATUS',entity:'CUSTOMER',entityId:parsed.data.id}});return NextResponse.json({ok:true});}
