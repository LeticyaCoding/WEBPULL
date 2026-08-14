import { NextResponse } from "next/server"; import { z } from "zod"; import { prisma } from "@/lib/prisma"; import { requireUser } from "@/lib/auth";
const schema=z.object({name:z.string().min(2),content:z.string().min(1),imageUrl:z.string().url().optional().or(z.literal(""))});
export async function GET(){const user=await requireUser();return NextResponse.json(await prisma.messageTemplate.findMany({where:{userId:user.id},orderBy:{updatedAt:"desc"}}));}
export async function POST(req:Request){try{const user=await requireUser(),b=schema.parse(await req.json());return NextResponse.json(await prisma.messageTemplate.create({data:{...b,userId:user.id}}),{status:201});}catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Erro"},{status:400});}}
