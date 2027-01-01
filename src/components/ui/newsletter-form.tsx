"use client";

import { ArrowRight, Check } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { useToast } from "@/components/providers/toast-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form-controls";
import { cn } from "@/lib/utils";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function NewsletterForm({ className }: { className?: string }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "success">("idle");
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const { toast } = useToast();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!EMAIL_PATTERN.test(email.trim())) {
      setStatus("error");
      return;
    }
    setStatus("success");
    setEmail("");
    toast({
      title: "You're on the list",
      description: "This is a demo only — no email will actually be sent.",
      variant: "success",
    });
  };

  if (status === "success") {
    return (
      <div
        className={cn(
          "flex items-start gap-3 rounded-2xl border border-aqua/35 bg-aqua/10 px-4 py-4 text-sm text-slate-100",
          className,
        )}
        role="status"
      >
        <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-aqua text-ink">
          <Check size={14} aria-hidden="true" />
        </span>
        <p className="leading-relaxed">
          <span className="font-semibold text-white">You&apos;re on the list.</span> This is a demo only —
          no email will actually be sent.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={cn("w-full", className)} noValidate>
      <label htmlFor={inputId} className="sr-only">
        Email address
      </label>
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-col gap-2 rounded-[22px] border border-white/15 bg-white/[0.07] p-1.5 sm:flex-row sm:rounded-full">
          <Input
            id={inputId}
            name="newsletter-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (status === "error") setStatus("idle");
            }}
            aria-invalid={status === "error"}
            aria-describedby={status === "error" ? errorId : undefined}
            className="h-11 rounded-full border-transparent bg-transparent px-4 text-white placeholder:text-slate-400 shadow-none hover:border-transparent focus:border-transparent focus:bg-white/[0.06] focus:shadow-none"
          />
          <Button type="submit" className="h-11 shrink-0 rounded-full px-5">
            Subscribe
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </div>
        {status === "error" ? (
          <p id={errorId} className="px-2 text-xs font-semibold text-red-200">
            Enter a valid email address to subscribe.
          </p>
        ) : null}
        <p className="px-2 text-[11px] leading-relaxed text-slate-400">
          Demo form only. No emails are stored or sent.
        </p>
      </div>
    </form>
  );
}
