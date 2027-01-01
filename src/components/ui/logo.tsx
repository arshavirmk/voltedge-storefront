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
        className="size-9 shrink-0 transition-transform duration-300 ease-out group-hover:-rotate-3 group-hover:scale-[1.04]"
        aria-hidden="true"
      >
        <rect width="40" height="40" rx="11" fill="#246BFD" />
        <path d="M9 11h11.5v3.6h-7.6v10.8h7.6V29H9V11Z" fill="#FFFFFF" fillOpacity="0.92" />
        <path d="M23.2 11H31v18h-7.8v-3.5h4.2V14.5h-4.2V11Z" fill="#52D9E8" />
        <path d="M18.2 15.2 24 15.2 21.1 20h4.2l-7.7 8.6 2-6.4h-4.2l2.8-7Z" fill="#C7F36B" />
      </svg>
      <span className="flex flex-col">
        <span
          className={cn(
            "font-display text-[21px] font-bold leading-none tracking-[-0.055em]",
            light ? "text-white" : "text-ink",
          )}
        >
          Volt<span className="text-volt">Edge</span>
        </span>{" "}
        <span
          className={cn(
            "mt-1 font-mono text-[7.5px] font-medium uppercase leading-none tracking-[0.22em]",
            light ? "text-slate-400" : "text-slate-500",
          )}
        >
          Electrical Supply
        </span>
      </span>
    </Link>
  );
}
