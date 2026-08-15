"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CalendarCheck, History, LayoutDashboard, LogOut, Menu, MessageSquareText, Upload, Users, X } from "lucide-react";
import { useState } from "react";

const navigation = [["/", "Visão geral", LayoutDashboard], ["/clientes", "Clientes", Users], ["/contatos", "Contatos", CalendarCheck], ["/mensagens", "Modelos", MessageSquareText], ["/historico", "Histórico", History], ["/importar", "Importar base", Upload]] as const;

export function AppShell({ children, userEmail }: { children: ReactNode; userEmail: string }) {
  const pathname = usePathname(); const router = useRouter(); const [open, setOpen] = useState(false);
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/login"); router.refresh(); }
  return <div className="min-h-screen bg-slate-50 lg:flex"><button aria-label="Abrir menu" className="fixed right-4 top-4 z-50 border border-slate-200 bg-white p-2 text-slate-700 shadow-sm lg:hidden" style={{ borderRadius: 8 }} onClick={() => setOpen(!open)}>{open ? <X size={20}/> : <Menu size={20}/>}</button>{open && <button aria-label="Fechar menu" className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden" onClick={() => setOpen(false)}/>}<aside className={`${open ? "translate-x-0" : "-translate-x-full"} fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white px-4 py-5 transition-transform lg:static lg:min-h-screen lg:translate-x-0`}><div className="flex items-center gap-3 px-2"><div className="flex h-9 w-9 items-center justify-center bg-blue-700 text-sm font-bold text-white" style={{ borderRadius: 8 }}>C</div><div><div className="text-sm font-semibold text-slate-900">Contatos CRM</div><div className="text-xs text-slate-500">Gestão comercial</div></div></div><div className="mt-9 px-2 text-[11px] font-semibold uppercase tracking-[.08em] text-slate-400">Navegação</div><nav className="mt-2 space-y-1">{navigation.map(([href, label, Icon]) => { const active = pathname === href; return <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition ${active ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"}`} style={{ borderRadius: 8 }}><Icon size={18}/>{label}</Link>; })}</nav><div className="mt-auto border-t border-slate-200 pt-4"><div className="truncate px-2 text-sm font-medium text-slate-700">{userEmail}</div><button className="mt-2 flex w-full items-center gap-2 px-2 py-2 text-sm text-slate-500 hover:bg-slate-50 hover:text-slate-900" style={{ borderRadius: 8 }} onClick={logout}><LogOut size={16}/>Sair</button></div></aside><main className="min-w-0 flex-1"><div className="mx-auto max-w-7xl p-5 lg:p-8">{children}</div></main></div>;
}
