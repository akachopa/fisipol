"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Menu, Search } from "lucide-react";
import { useState } from "react";
import { initials } from "@/lib/utils";

export function Topbar({
  name,
  unread,
  onMenu,
}: {
  name: string;
  unread: number;
  onMenu: () => void;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white/90 px-4 backdrop-blur">
      <button className="rounded-xl p-2 hover:bg-slate-100 lg:hidden" onClick={onMenu} aria-label="Menu">
        <Menu className="h-5 w-5" />
      </button>
      <form
        className="relative flex-1"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/search?q=${encodeURIComponent(q)}`);
        }}
      >
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari isu, penelitian, data, dokumen..."
          className="h-10 w-full rounded-xl border border-line bg-paper pl-10 pr-3 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
        />
      </form>
      <Link href="/notifications" className="relative rounded-xl p-2 hover:bg-slate-100">
        <Bell className="h-5 w-5 text-navy" />
        {unread > 0 && (
          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-accent" />
        )}
      </Link>
      <Link href="/settings" className="flex items-center gap-2 rounded-xl px-2 py-1 hover:bg-slate-50">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-xs font-semibold text-white">
          {initials(name)}
        </div>
        <span className="hidden text-sm font-medium text-navy md:block">{name}</span>
      </Link>
    </header>
  );
}
