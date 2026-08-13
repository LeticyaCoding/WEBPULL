import "./globals.css";
import type { ReactNode } from "react";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";

export const metadata = { title: "Contatos WhatsApp", description: "Organizador diário de contatos via WhatsApp" };

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const user = await getSessionUser();
  return <html lang="pt-BR"><body>{user ? <AppShell userEmail={user.email}>{children}</AppShell> : children}</body></html>;
}
