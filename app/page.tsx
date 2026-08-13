import Link from "next/link";
import { ArrowRight, Clock3, MessageCircle, Send, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { endOfToday, startOfToday } from "@/lib/dates";

export default async function Dashboard() {
  const user = await requireUser(); const todayStart = startOfToday(); const todayEnd = endOfToday();
  const [total, today, contacted, responses, pending] = await Promise.all([
    prisma.client.count({ where: { userId: user.id } }), prisma.dailyContact.count({ where: { userId: user.id, date: { gte: todayStart, lte: todayEnd } } }), prisma.dailyContact.count({ where: { userId: user.id, date: { gte: todayStart, lte: todayEnd }, status: "ENVIADO" } }), prisma.dailyContact.count({ where: { userId: user.id, date: { gte: todayStart, lte: todayEnd }, responseStatus: "RESPONDEU" } }), prisma.dailyContact.count({ where: { userId: user.id, date: { gte: todayStart, lte: todayEnd }, status: "PENDENTE" } }),
  ]);
  const cards = [["Clientes", total, Users], ["Selecionados hoje", today, Clock3], ["Contatados hoje", contacted, Send], ["Respostas", responses, MessageCircle], ["Pendentes", pending, Clock3]] as const;
  return <div><div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-center"><div><h1 className="text-2xl font-bold">Dashboard</h1><p className="text-sm text-slate-500">Seu painel diário, sem foguetes nem automação clandestina.</p></div><div className="flex gap-2"><Link href="/contatos" className="btn-secondary">Selecionar clientes</Link><Link href="/contatos?iniciar=1" className="btn-primary">Iniciar contatos</Link></div></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">{cards.map(([label, value, Icon]) => <div className="card p-4" key={label}><Icon size={20} className="text-blue-600"/><div className="mt-4 text-2xl font-bold">{value}</div><div className="text-sm text-slate-500">{label}</div></div>)}</div><div className="mt-6 grid gap-4 md:grid-cols-2"><Link href="/clientes" className="card p-5 hover:border-blue-300"><div className="flex items-center justify-between"><div><h2 className="font-semibold">Gerenciar clientes</h2><p className="mt-1 text-sm text-slate-500">Cadastre, edite, filtre e selecione.</p></div><ArrowRight/></div></Link><Link href="/mensagens" className="card p-5 hover:border-blue-300"><div className="flex items-center justify-between"><div><h2 className="font-semibold">Preparar mensagens</h2><p className="mt-1 text-sm text-slate-500">Crie modelos com a variável {"{{nome}}"}.</p></div><ArrowRight/></div></Link></div></div>;
}
