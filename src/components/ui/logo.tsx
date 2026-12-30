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
        viewBox="0 0 36 36"
        className={cn(
          "size-9 shrink-0 transition-transform duration-300 ease-out group-hover:scale-[1.04]",
          light && "ring-1 ring-white/20",
        )}
        aria-hidden="true"
      >
        <rect width="36" height="36" fill="#161916" />
        <rect x="0" y="0" width="5" height="36" fill="#e84a1c" />
        <path d="M23.4 5.5 12.2 19.1h6.9l-2.8 11.4 12.1-15.6h-7.1l2.1-9.4Z" fill="#ff6b3d" />
        <path d="M8 31h24" stroke="#fbfaf5" strokeOpacity="0.35" strokeWidth="1" />
      </svg>
      <span className="flex flex-col">
        <span
          className={cn(
            "font-display text-[22px] font-extrabold leading-none tracking-[-0.035em]",
            light ? "text-white" : "text-navy-950",
          )}
        >
          Volt<span className={light ? "text-amber-400" : "text-amber-700"}>Edge</span>
        </span>{" "}
        <span
          className={cn(
            "mt-1 text-[8px] font-extrabold uppercase leading-none tracking-[0.24em]",
            light ? "text-slate-400" : "text-slate-500",
          )}
        >
          Electrical Supply
        </span>
      </span>
    </Link>
  );
}
