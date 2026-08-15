import { cn } from "@/lib/utils";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden>
        <circle cx="20" cy="20" r="19" fill="#10233f" />
        <path d="M11 24V16l9-6 9 6v8" fill="none" stroke="#f3e8ff" strokeWidth="1.6" />
        <path d="M14 24v-5h12v5" fill="none" stroke="#c4b5fd" strokeWidth="1.4" />
        <circle cx="20" cy="14" r="1.4" fill="#a78bfa" />
        <path d="M8 27c3 4 8 6 12 6s9-2 12-6" fill="none" stroke="#6d28d9" strokeWidth="1.5" />
      </svg>
      {!compact && (
        <div className="leading-tight">
          <p className="text-sm font-semibold tracking-tight text-navy">FISIPOL</p>
          <p className="text-[11px] text-muted">Research & Policy Lab</p>
        </div>
      )}
    </div>
  );
}
