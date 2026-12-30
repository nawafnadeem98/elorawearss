import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { createSession } from '@/lib/auth';

const schema = z.object({name:z.string().trim().min(2).max(80),email:z.string().email().transform(v=>v.toLowerCase()),password:z.string().min(8).max(72)});

export async function POST(request) {
  const parsed = schema.safeParse(await request.json().catch(()=>null));
  if (!parsed.success) return NextResponse.json({error:'Check the name, email and password fields.'},{status:400});
  try {
    const existing = await prisma.user.findUnique({where:{email:parsed.data.email}});
    if (existing) return NextResponse.json({error:'An account already exists with this email.'},{status:409});
    const user = await prisma.user.create({data:{name:parsed.data.name,email:parsed.data.email,passwordHash:await bcrypt.hash(parsed.data.password,12),role:'CUSTOMER'}});
    const token = await createSession(user);
    const response = NextResponse.json({ok:true,user:{id:user.id,name:user.name,email:user.email,role:user.role}});
    response.cookies.set('elora_session',token,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',maxAge:60*60*24*7});
    return response;
  } catch (error) { console.error(error); return NextResponse.json({error:'Registration is unavailable.'},{status:503}); }
}
