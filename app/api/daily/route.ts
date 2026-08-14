import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { endOfToday, startOfToday } from "@/lib/dates";
import { renderTemplate } from "@/lib/templates";

const selectSchema = z.object({ clientIds: z.array(z.string()).max(40), templateId: z.string().optional(), auto: z.boolean().optional() });
const updateSchema = z.object({ id: z.string(), action: z.enum(["ENVIADO", "RESPONDEU", "NAO_RESPONDEU", "SEM_INTERESSE", "RETORNO_FUTURO", "NAO_CONTATAR", "PULADO"]), message: z.string().optional(), notes: z.string().optional() });

export async function GET() {
  const user = await requireUser();
  return NextResponse.json(await prisma.dailyContact.findMany({ where: { userId: user.id, date: { gte: startOfToday(), lte: endOfToday() } }, include: { client: true }, orderBy: { position: "asc" } }));
}

export async function POST(req: Request) {
  try {
    const user = await requireUser(); const body = selectSchema.parse(await req.json()); let ids = [...new Set(body.clientIds)];
    if (body.auto) {
      const already = await prisma.dailyContact.findMany({ where: { userId: user.id, date: { gte: startOfToday(), lte: endOfToday() } }, select: { clientId: true } });
      const excluded = new Set(already.map((contact) => contact.clientId));
      const candidates = await prisma.client.findMany({ where: { userId: user.id, status: { not: "NAO_CONTATAR" }, id: { notIn: [...excluded] } } });
      candidates.sort((first, second) => { if (!first.lastContactAt && !second.lastContactAt) return first.createdAt.getTime() - second.createdAt.getTime(); if (!first.lastContactAt) return -1; if (!second.lastContactAt) return 1; return first.lastContactAt.getTime() - second.lastContactAt.getTime(); });
      ids = candidates.slice(0, 40).map((client) => client.id);
    }
    if (ids.length > 40) return NextResponse.json({ error: "Máximo de 40 clientes" }, { status: 400 });
    const clients = await prisma.client.findMany({ where: { userId: user.id, id: { in: ids }, status: { not: "NAO_CONTATAR" } } });
    if (clients.length !== ids.length) return NextResponse.json({ error: "Há clientes inválidos ou marcados como Não contatar" }, { status: 400 });
    const template = body.templateId ? await prisma.messageTemplate.findFirst({ where: { id: body.templateId, userId: user.id } }) : null;
    const existing = await prisma.dailyContact.findMany({ where: { userId: user.id, date: { gte: startOfToday(), lte: endOfToday() }, clientId: { in: ids } } }); const existingIds = new Set(existing.map((contact) => contact.clientId));
    if (template) {
      const clientsById = new Map(clients.map((client) => [client.id, client]));
      await Promise.all(existing.filter((contact) => contact.status === "PENDENTE").map((contact) => prisma.dailyContact.update({ where: { id: contact.id }, data: { message: renderTemplate(template.content, clientsById.get(contact.clientId)?.name ?? ""), imageUrl: template.imageUrl } })));
    }
    let position = (await prisma.dailyContact.count({ where: { userId: user.id, date: { gte: startOfToday(), lte: endOfToday() } } })) + 1;
    for (const client of clients) { if (!existingIds.has(client.id)) await prisma.dailyContact.create({ data: { userId: user.id, clientId: client.id, date: startOfToday(), position: position++, message: template ? renderTemplate(template.content, client.name) : null, imageUrl: template?.imageUrl } }); }
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Erro" }, { status: 400 }); }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireUser(); const body = updateSchema.parse(await req.json()); const contact = await prisma.dailyContact.findFirst({ where: { id: body.id, userId: user.id }, include: { client: true } });
    if (!contact) return NextResponse.json({ error: "Contato não encontrado" }, { status: 404 });
    const now = new Date(); const isSent = body.action === "ENVIADO";
    const responseMap = { RESPONDEU: "RESPONDEU", NAO_RESPONDEU: "NAO_RESPONDEU", SEM_INTERESSE: "SEM_INTERESSE", RETORNO_FUTURO: "RETORNO_FUTURO", NAO_CONTATAR: "NAO_CONTATAR" } as const;
    const responseStatus = responseMap[body.action as keyof typeof responseMap];
    await prisma.$transaction(async (transaction) => {
      await transaction.dailyContact.update({ where: { id: contact.id }, data: { status: isSent ? "ENVIADO" : body.action === "PULADO" ? "PULADO" : "FINALIZADO", contactedAt: isSent ? now : contact.contactedAt, message: body.message ?? contact.message, responseStatus: responseStatus ?? contact.responseStatus, notes: body.notes ?? contact.notes } });
      if (isSent) { await transaction.client.update({ where: { id: contact.clientId }, data: { lastContactAt: now, contactCount: { increment: 1 }, status: "CONTATADO" } }); await transaction.contactHistory.create({ data: { userId: user.id, clientId: contact.clientId, dailyContactId: contact.id, contactedAt: now, message: body.message ?? contact.message, status: "ENVIADO", responseStatus: responseStatus ?? null, notes: body.notes ?? null } }); }
      if (responseStatus) { const status = responseStatus === "RESPONDEU" ? "RESPONDEU" : responseStatus === "SEM_INTERESSE" ? "SEM_INTERESSE" : responseStatus === "NAO_CONTATAR" ? "NAO_CONTATAR" : "CONTATADO"; await transaction.client.update({ where: { id: contact.clientId }, data: { status, responded: responseStatus === "RESPONDEU", notes: body.notes ?? contact.client.notes } }); }
    });
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Erro" }, { status: 400 }); }
}
