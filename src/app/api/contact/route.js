import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

const schema=z.object({name:z.string().trim().min(2).max(100),email:z.string().email(),phone:z.string().trim().max(30).optional(),subject:z.string().trim().min(2).max(120),message:z.string().trim().min(10).max(3000)});

export async function POST(request){
  const parsed=schema.safeParse(await request.json().catch(()=>null));
  if(!parsed.success)return NextResponse.json({error:'Please complete every required field.'},{status:400});
  try{
    await prisma.contactMessage.create({data:{name:parsed.data.name,email:parsed.data.email,phone:parsed.data.phone||null,subject:parsed.data.subject,message:parsed.data.message}});
    return NextResponse.json({ok:true});
  }catch(error){console.error(error);return NextResponse.json({error:'Your message could not be saved.'},{status:503});}
}
