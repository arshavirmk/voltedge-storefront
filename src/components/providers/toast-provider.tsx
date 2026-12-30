"use client";

import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type ToastVariant = "success" | "error" | "info";

export interface ToastOptions {
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

interface ToastItem {
  id: number;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toast: (input: ToastOptions | string) => void;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);
const MAX_VISIBLE = 3;
let toastSequence = 0;

const variantStyles: Record<ToastVariant, string> = {
  success: "border-emerald-400/45 bg-navy-950 text-white",
  error: "border-red-400/50 bg-red-950 text-white",
  info: "border-amber-500/60 bg-navy-950 text-white",
};

const variantIcons: Record<ToastVariant, ReactNode> = {
  success: <CircleCheck size={19} className="mt-0.5 shrink-0 text-emerald-400" aria-hidden="true" />,
  error: <CircleAlert size={19} className="mt-0.5 shrink-0 text-red-300" aria-hidden="true" />,
  info: <Info size={19} className="mt-0.5 shrink-0 text-amber-300" aria-hidden="true" />,
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
    setToasts((previous) => previous.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (input: ToastOptions | string) => {
      const options: ToastOptions = typeof input === "string" ? { title: input } : input;
      const id = ++toastSequence;
      const item: ToastItem = {
        id,
        title: options.title,
        description: options.description,
        variant: options.variant ?? "success",
      };
      setToasts((previous) => [...previous, item].slice(-MAX_VISIBLE));

      const duration = options.duration ?? 5000;
      if (duration > 0) {
        const timer = setTimeout(() => dismiss(id), duration);
        timers.current.set(id, timer);
      }
    },
    [dismiss],
  );

  useEffect(() => {
    const activeTimers = timers.current;
    return () => {
      for (const timer of activeTimers.values()) clearTimeout(timer);
      activeTimers.clear();
    };
  }, []);

  const value = useMemo<ToastContextValue>(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[95] flex flex-col items-end gap-2 sm:bottom-6 sm:left-auto sm:right-6 sm:w-[390px]"
      >
        {toasts.map((item) => (
          <div
            key={item.id}
            role="status"
            className={cn(
              "toast-enter pointer-events-auto flex w-full items-start gap-3 rounded-md border border-l-[3px] px-4 py-3.5 shadow-[var(--shadow-float)]",
              variantStyles[item.variant],
            )}
          >
            {variantIcons[item.variant]}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold leading-snug">{item.title}</p>
              {item.description ? (
                <p className="mt-0.5 text-[13px] leading-snug text-white/75">{item.description}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="Dismiss notification"
              className="-mr-1 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[3px] text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }
  return context;
}
