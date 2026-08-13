"use client";
import { useEffect, useState } from "react";
export function Toast({ message, type = "success" }: { message?: string; type?: "success" | "error" }) {
  const [visible, setVisible] = useState(!!message);
  useEffect(() => { setVisible(!!message); const t = setTimeout(() => setVisible(false), 3000); return () => clearTimeout(t); }, [message]);
  if (!visible || !message) return null;
  return <div className={`fixed right-4 top-4 z-50 rounded-lg px-4 py-3 text-sm text-white shadow-lg ${type === "error" ? "bg-red-600" : "bg-green-600"}`}>{message}</div>;
}
