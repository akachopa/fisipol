"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BookOpen,
  Briefcase,
  ClipboardList,
  Compass,
  Files,
  GitBranch,
  GraduationCap,
  Landmark,
  LayoutDashboard,
  Library,
  Settings,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { NAV_ITEMS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const ICONS = {
  LayoutDashboard,
  Briefcase,
  Compass,
  BookOpen,
  ClipboardList,
  GitBranch,
  Landmark,
  GraduationCap,
  Files,
  Library,
  Settings,
  Bell,
};

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden w-64 shrink-0 border-r border-line bg-white lg:flex lg:flex-col">
      <div className="px-5 py-5">
        <Link href="/dashboard">
          <Logo />
        </Link>
      </div>
      <nav className="flex-1 space-y-0.5 px-3 pb-6">
        {NAV_ITEMS.map((item) => {
          const Icon = ICONS[item.icon];
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                active ? "bg-navy text-white" : "text-slate-600 hover:bg-slate-50 hover:text-navy",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-line p-4 text-xs text-muted">
        AI adalah partner berpikir, bukan pengganti peneliti.
      </div>
    </aside>
  );
}
