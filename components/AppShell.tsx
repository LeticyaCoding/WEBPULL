"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Users, CalendarCheck, MessageSquareText, Upload, History, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";

const nav = [
  ["/", "Dashboard", LayoutDashboard], ["/clientes", "Clientes", Users], ["/contatos", "Contatos de Hoje", CalendarCheck],
  ["/mensagens", "Mensagens", MessageSquareText], ["/importar", "Importar", Upload], ["/historico", "Histórico", History],
] as const;

export function AppShell({ children, userEmail }: { children: ReactNode; userEmail: string }) {
  const path = usePathname(); const router = useRouter(); const [open, setOpen] = useState(false);
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/login"); router.refresh(); }
  return <div className="min-h-screen md:flex">
    <button className="fixed right-4 top-4 z-50 rounded-lg bg-white p-2 shadow md:hidden" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
    <aside className={`${open ? "translate-x-0" : "-translate-x-full"} fixed z-40 flex h-full w-64 flex-col border-r bg-white p-4 transition md:static md:min-h-screen md:translate-x-0`}>
      <div className="mb-8 px-2"><div className="text-lg font-bold">Contatos WhatsApp</div><div className="text-xs text-slate-500">Organização diária</div></div>
      <nav className="space-y-1">{nav.map(([href,label,Icon]) => <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${path === href ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50"}`}><Icon size={18}/>{label}</Link>)}</nav>
      <div className="mt-auto border-t pt-4"><div className="truncate text-xs text-slate-500">{userEmail}</div><button className="mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50" onClick={logout}><LogOut size={17}/>Sair</button></div>
    </aside>
    <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
  </div>;
}
