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
    "inline-flex cursor-pointer items-center justify-center rounded-full text-ink transition-colors hover:bg-volt hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-ink",
    compact ? "size-8" : "size-10",
  );
  const safeMax = Math.max(min, max);

  return (
    <div
      role="group"
      aria-label={`Quantity for ${productName}`}
      className="inline-flex items-center gap-0.5 overflow-hidden rounded-full border border-line bg-mist p-1"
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
          "select-none text-center font-semibold tabular-nums text-ink",
          compact ? "min-w-7 text-sm" : "min-w-10 text-[15px]",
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
