import { Star } from "lucide-react";
import { formatRating } from "@/lib/format";
import { cn } from "@/lib/utils";

interface RatingProps {
  value: number;
  count: number;
  size?: number;
  className?: string;
  showCount?: boolean;
}

export function Rating({ value, count, size = 13, className, showCount = true }: RatingProps) {
  if (count <= 0 || !Number.isFinite(value) || value <= 0) {
    return <span className={cn("text-xs text-slate-500", className)}>No demo reviews yet</span>;
  }

  const rounded = Math.round(value);
  const reviewLabel = count === 1 ? "review" : "reviews";

  return (
    <span
      role="img"
      className={cn("inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs", className)}
      aria-label={`Rated ${formatRating(value)} out of 5 from ${count} demo ${reviewLabel}`}
    >
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={size}
            strokeWidth={1.5}
            className={star <= rounded ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-300"}
          />
        ))}
      </span>
      <span className="font-bold text-navy-900" aria-hidden="true">
        {formatRating(value)}
      </span>
      {showCount ? (
        <span className="text-slate-500" aria-hidden="true">
          ({count} demo {reviewLabel})
        </span>
      ) : null}
    </span>
  );
}
