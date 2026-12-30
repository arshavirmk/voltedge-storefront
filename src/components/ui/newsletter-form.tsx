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
          "flex items-start gap-3 rounded-md border border-emerald-400/40 bg-emerald-400/10 px-4 py-3.5 text-sm text-emerald-50",
          className,
        )}
        role="status"
      >
        <Check size={17} className="mt-0.5 shrink-0 text-emerald-300" aria-hidden="true" />
        <p>
          <span className="font-bold text-white">You&apos;re on the list.</span> This is a demo only — no
          email will actually be sent.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={cn("w-full", className)} noValidate>
      <label htmlFor={inputId} className="sr-only">
        Email address
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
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
          className="h-11 rounded-[3px] border-white/25 bg-white/10 text-white placeholder:text-slate-300 hover:border-white/50 focus:bg-white/15"
        />
        <Button type="submit" className="h-11 shrink-0 rounded-[3px] px-5">
          Subscribe
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>
      {status === "error" ? (
        <p id={errorId} className="mt-2 text-xs font-semibold text-red-200">
          Enter a valid email address to subscribe.
        </p>
      ) : null}
      <p className="mt-2 text-xs text-slate-400">Demo form only. No emails are stored or sent.</p>
    </form>
  );
}
