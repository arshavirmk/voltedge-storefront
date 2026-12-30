"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuantityStepperProps {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  productName: string;
  compact?: boolean;
  disabled?: boolean;
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  productName,
  compact = false,
  disabled = false,
}: QuantityStepperProps) {
  const buttonClass = cn(
    "inline-flex cursor-pointer items-center justify-center text-navy-900 transition-colors hover:bg-navy-950 hover:text-white disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-navy-900",
    compact ? "size-9" : "size-11",
  );
  const safeMax = Math.max(min, max);

  return (
    <div
      role="group"
      aria-label={`Quantity for ${productName}`}
      className="inline-flex items-center overflow-hidden rounded-[3px] border border-slate-300 bg-white"
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        aria-label={`Decrease quantity of ${productName}`}
        className={buttonClass}
      >
        <Minus size={15} aria-hidden="true" />
      </button>
      <span
        aria-live="polite"
        aria-label={`Quantity: ${value}`}
        className={cn(
          "select-none text-center font-bold tabular-nums text-navy-950",
          compact ? "min-w-8 text-sm" : "min-w-11 text-[15px]",
        )}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(safeMax, value + 1))}
        disabled={disabled || value >= safeMax}
        aria-label={`Increase quantity of ${productName}`}
        className={buttonClass}
      >
        <Plus size={15} aria-hidden="true" />
      </button>
    </div>
  );
}
