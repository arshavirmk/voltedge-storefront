import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  variant = "dark",
  className,
  onClick,
}: {
  variant?: "dark" | "light";
  className?: string;
  onClick?: () => void;
}) {
  const light = variant === "light";
  return (
    <Link
      href="/"
      aria-label="VoltEdge Electrical Supply home"
      onClick={onClick}
      className={cn("group inline-flex shrink-0 items-center gap-2.5", className)}
    >
      <svg
        viewBox="0 0 40 40"
        className={cn(
          "size-9 shrink-0 transition-transform duration-200 group-hover:-rotate-3",
          light ? "drop-shadow-[0_4px_12px_rgba(0,0,0,0.35)]" : "shadow-[0_6px_14px_-6px_rgba(7,21,37,0.55)] rounded-[10px]",
        )}
        aria-hidden="true"
      >
        <rect width="40" height="40" rx="10" fill="#071525" />
        <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="9.25" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />
        <path d="M22.9 6.5 10.2 22.9h7.9L16.6 33.5 29.8 16.8h-8L22.9 6.5Z" fill="#FBBF24" />
      </svg>
      <span className="flex flex-col">
        <span
          className={cn(
            "font-display text-[21px] font-extrabold leading-none tracking-[-0.045em]",
            light ? "text-white" : "text-navy-950",
          )}
        >
          Volt<span className={light ? "text-amber-400" : "text-amber-700"}>Edge</span>
        </span>{" "}
        <span
          className={cn(
            "mt-1 text-[8px] font-extrabold uppercase leading-none tracking-[0.25em]",
            light ? "text-slate-400" : "text-slate-500",
          )}
        >
          Electrical Supply
        </span>
      </span>
    </Link>
  );
}
