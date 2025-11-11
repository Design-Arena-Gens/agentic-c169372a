import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("fade-edge relative overflow-hidden rounded-3xl border border-slate-800/60 bg-slate-900/50", className)}>
      {children}
    </div>
  );
}
