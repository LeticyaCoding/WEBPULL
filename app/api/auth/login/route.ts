import { NextResponse } from "next/server";
import { z } from "zod";
import { createSession, verifyCredentials } from "@/lib/auth";
const schema=z.object({email:z.string().email(),password:z.string().min(1)});
export async function POST(req:Request){try{const body=schema.parse(await req.json());const user=await verifyCredentials(body.email,body.password);if(!user)return NextResponse.json({error:"Credenciais inválidas"},{status:401});await createSession(user.id);return NextResponse.json({ok:true});}catch{return NextResponse.json({error:"Dados inválidos"},{status:400});}}
