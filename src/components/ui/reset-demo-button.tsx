"use client";

import { RefreshCcw } from "lucide-react";
import { useToast } from "@/components/providers/toast-provider";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useDemoStore } from "@/store/use-demo-store";

export function ResetDemoButton({
  tone = "default",
  className,
}: {
  tone?: "default" | "on-dark";
  className?: string;
}) {
  const resetDemo = useDemoStore((state) => state.resetDemo);
  const { toast } = useToast();

  const handleReset = () => {
    const confirmed = window.confirm(
      "Reset all local demo data? This restores the original catalog, sample orders and demo accounts, and clears any changes you made in this browser.",
    );
    if (!confirmed) return;
    resetDemo();
    toast({
      title: "Demo data reset",
      description: "The catalog, sample orders and demo accounts are back to their original state.",
      variant: "success",
    });
  };

  if (tone === "on-dark") {
    return (
      <button
        type="button"
        onClick={handleReset}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-sm text-xs font-semibold text-slate-400 underline decoration-slate-600 underline-offset-4 transition hover:text-white hover:decoration-slate-300",
          className,
        )}
      >
        <RefreshCcw size={12} aria-hidden="true" />
        Reset demo data
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleReset}
      className={buttonStyles("outline", "sm", cn("cursor-pointer", className))}
    >
      <RefreshCcw size={14} aria-hidden="true" />
      Reset demo data
    </button>
  );
}
