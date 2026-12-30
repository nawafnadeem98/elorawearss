import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request) {
  const body = await request.json();
  const email = String(body.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({error:'Enter a valid email address.'},{status:400});
  try {
    await prisma.newsletterSubscriber.upsert({where:{email},update:{active:true},create:{email}});
    return NextResponse.json({ok:true});
  } catch {
    return NextResponse.json({error:'Newsletter service unavailable.'},{status:503});
  }
}
