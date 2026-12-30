import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone =
  | "sale"
  | "new"
  | "best"
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "accent"
  | "outline"
  | "dark";

const toneClasses: Record<BadgeTone, string> = {
  sale: "border-amber-500 bg-amber-500 text-black",
  new: "border-navy-950 bg-navy-950 text-white",
  best: "border-navy-950/15 bg-white/95 text-navy-950",
  neutral: "border-slate-200 bg-slate-100 text-slate-700",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  warning: "border-amber-200 bg-amber-50 text-amber-900",
  danger: "border-red-200 bg-red-50 text-red-800",
  info: "border-slate-200 bg-white text-slate-700",
  accent: "border-amber-200 bg-amber-50 text-amber-900",
  outline: "border-slate-300 bg-transparent text-slate-700",
  dark: "border-transparent bg-navy-900 text-white",
};

export function Badge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-[2px] border px-2 py-1 text-[10px] font-extrabold uppercase leading-none tracking-[0.09em]",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
