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
  sale: "border-lime bg-lime text-ink",
  new: "border-volt bg-volt text-white",
  best: "border-white/70 bg-white/95 text-ink",
  neutral: "border-line bg-slate-100 text-slate-700",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  warning: "border-amber-200 bg-amber-50 text-amber-900",
  danger: "border-red-200 bg-red-50 text-red-800",
  info: "border-line bg-white text-slate-700",
  accent: "border-amber-200 bg-amber-50 text-amber-900",
  outline: "border-slate-300 bg-transparent text-slate-700",
  dark: "border-transparent bg-ink text-white",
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
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase leading-none tracking-[0.08em]",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
