import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger"
  | "light"
  | "outline-light";

export type ButtonSize = "sm" | "md" | "lg" | "icon";

const baseClasses =
  "inline-flex cursor-pointer select-none items-center justify-center gap-2 rounded-md border font-sans font-bold tracking-[-0.005em] transition-[background-color,border-color,color,transform] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-55 aria-disabled:pointer-events-none aria-disabled:opacity-55 active:translate-y-px";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "border-amber-500 bg-amber-500 text-black hover:border-amber-400 hover:bg-amber-400 active:bg-amber-600 focus-visible:outline-navy-950",
  secondary:
    "border-navy-950 bg-navy-950 text-white hover:border-navy-800 hover:bg-navy-800 active:bg-navy-700 focus-visible:outline-amber-600",
  outline:
    "border-slate-300 bg-white text-navy-950 hover:border-navy-950 hover:bg-navy-50 active:bg-navy-100 focus-visible:outline-amber-600",
  ghost:
    "border-transparent text-navy-900 hover:bg-navy-50 hover:text-navy-950 active:bg-navy-100 focus-visible:outline-amber-600",
  danger:
    "border-red-700 bg-red-700 text-white hover:border-red-800 hover:bg-red-800 active:bg-red-900 focus-visible:outline-red-700",
  light:
    "border-white bg-white text-navy-950 hover:border-slate-100 hover:bg-slate-100 active:bg-slate-200 focus-visible:outline-amber-400",
  "outline-light":
    "border-white/30 bg-transparent text-white hover:border-white hover:bg-white/10 active:bg-white/15 focus-visible:outline-amber-400",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-[13px]",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-[15px]",
  icon: "size-10 p-0",
};

export function buttonStyles(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
): string {
  return cn(baseClasses, variantClasses[variant], sizeClasses[size], className);
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({ variant = "primary", size = "md", className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonStyles(variant, size, className)} {...props} />;
}

interface ButtonLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link href={href} className={buttonStyles(variant, size, className)} {...props}>
      {children}
    </Link>
  );
}
