import { NextResponse } from 'next/server';
import { z } from 'zod';
export async function POST(request){const parsed=z.object({email:z.string().email()}).safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:'Enter a valid email address.'},{status:400});if(!process.env.SMTP_HOST)return NextResponse.json({error:'Password recovery email is not configured yet.'},{status:503});return NextResponse.json({ok:true});}
