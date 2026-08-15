"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Users, CalendarCheck, MessageSquareText, Upload, History, LogOut, Menu, X, ChevronRight } from "lucide-react";
import { useState } from "react";

const nav = [
  ["/", "Dashboard", LayoutDashboard], ["/clientes", "Clientes", Users], ["/contatos", "Contatos de Hoje", CalendarCheck],
  ["/mensagens", "Mensagens", MessageSquareText], ["/importar", "Importar", Upload], ["/historico", "Histórico", History],
] as const;

export function AppShell({ children, userEmail }: { children: ReactNode; userEmail: string }) {
  const path = usePathname(); const router = useRouter(); const [open, setOpen] = useState(false);
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/login"); router.refresh(); }
  return <div className="min-h-screen md:flex">
    <button aria-label="Abrir menu" className="fixed right-4 top-4 z-50 rounded-xl border border-slate-200 bg-white p-2 shadow-sm md:hidden" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
    {open && <button aria-label="Fechar menu" className="fixed inset-0 z-30 bg-slate-950/30 md:hidden" onClick={() => setOpen(false)}/>}<aside className={`${open ? "translate-x-0" : "-translate-x-full"} fixed z-40 flex h-full w-72 flex-col bg-slate-950 px-4 py-5 text-slate-300 transition md:static md:min-h-screen md:translate-x-0`}>
      <div className="mb-9 flex items-center gap-3 px-2"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-black text-white">C</div><div><div className="font-semibold tracking-tight text-white">Contatos CRM</div><div className="text-xs text-slate-400">Central comercial</div></div></div>
      <div className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">Operação</div><nav className="space-y-1">{nav.map(([href,label,Icon]) => <Link key={href} href={href} onClick={() => setOpen(false)} className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${path === href ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30" : "text-slate-300 hover:bg-slate-800 hover:text-white"}`}><Icon size={18}/><span>{label}</span>{path === href && <ChevronRight className="ml-auto" size={16}/>}</Link>)}</nav>
      <div className="mt-auto rounded-xl border border-slate-800 bg-slate-900 p-3"><div className="truncate text-sm font-medium text-white">{userEmail}</div><div className="mt-1 text-xs text-slate-400">Conta ativa</div><button className="mt-3 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white" onClick={logout}><LogOut size={16}/>Sair</button></div>
    </aside>
    <main className="min-w-0 flex-1 p-4 md:p-8 xl:p-10">{children}</main>
  </div>;
}
