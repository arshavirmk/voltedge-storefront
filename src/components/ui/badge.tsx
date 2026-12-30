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
  sale: "border-transparent bg-amber-400 text-navy-950",
  new: "border-transparent bg-navy-950 text-white",
  best: "border-slate-200 bg-white/95 text-navy-900 shadow-sm backdrop-blur",
  neutral: "border-slate-200 bg-slate-100 text-slate-700",
  success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  danger: "border-red-200 bg-red-50 text-red-700",
  info: "border-sky-200 bg-sky-50 text-sky-700",
  accent: "border-indigo-200 bg-indigo-50 text-indigo-700",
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
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10.5px] font-extrabold uppercase leading-none tracking-[0.09em]",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
