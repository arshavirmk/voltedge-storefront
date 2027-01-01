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
  "inline-flex cursor-pointer select-none items-center justify-center gap-2 rounded-full border font-sans font-semibold tracking-[-0.01em] transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-55 aria-disabled:pointer-events-none aria-disabled:opacity-55 active:translate-y-px";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "border-volt bg-volt text-white shadow-[0_10px_24px_-14px_rgba(36,107,253,0.9)] hover:border-volt-deep hover:bg-volt-deep focus-visible:outline-volt",
  secondary:
    "border-ink bg-ink text-white hover:border-navy-800 hover:bg-navy-800 focus-visible:outline-volt",
  outline:
    "border-slate-300 bg-white text-ink hover:border-volt hover:bg-amber-50 focus-visible:outline-volt",
  ghost:
    "border-transparent text-slate-700 hover:bg-slate-100 hover:text-ink focus-visible:outline-volt",
  danger:
    "border-red-700 bg-red-700 text-white hover:border-red-800 hover:bg-red-800 active:bg-red-900 focus-visible:outline-red-700",
  light:
    "border-white bg-white text-ink hover:border-slate-100 hover:bg-slate-100 focus-visible:outline-aqua",
  "outline-light":
    "border-white/30 bg-white/5 text-white hover:border-white hover:bg-white/12 focus-visible:outline-aqua",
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
