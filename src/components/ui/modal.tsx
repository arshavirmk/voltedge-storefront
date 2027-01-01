"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  variant?: "center" | "drawer";
  hideHeader?: boolean;
  headerClassName?: string;
  bodyClassName?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  className,
  variant = "center",
  hideHeader = false,
  headerClassName,
  bodyClassName,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) {
        try {
          dialog.showModal();
        } catch {
          dialog.setAttribute("open", "");
        }
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      event.preventDefault();
      onCloseRef.current();
    };
    const handleClick = (event: MouseEvent) => {
      if (event.target === dialog) onCloseRef.current();
    };

    dialog.addEventListener("cancel", handleCancel);
    dialog.addEventListener("click", handleClick);
    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      dialog.removeEventListener("click", handleClick);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={hideHeader ? undefined : titleId}
      aria-label={hideHeader ? title : undefined}
      className={cn(
        variant === "drawer" ? "modal-drawer" : "modal-panel w-[calc(100vw-2rem)] max-w-lg",
        className,
      )}
    >
      <div
        className={cn(
          "flex flex-col overflow-hidden bg-white",
          variant === "drawer"
            ? "drawer-enter h-full"
            : "modal-enter max-h-[min(90dvh,880px)] rounded-[26px] border border-line shadow-[0_32px_80px_-32px_rgba(14,34,56,0.55)]",
        )}
      >
        {hideHeader ? null : (
          <div
            className={cn(
              "flex shrink-0 items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6",
              headerClassName,
            )}
          >
            <div>
              <h2
                id={titleId}
                className="font-display text-lg font-semibold tracking-[-0.02em] text-ink"
              >
                {title}
              </h2>
              {description ? <p className="mt-1 text-sm text-slate-600">{description}</p> : null}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-mist text-slate-600 transition hover:border-volt/40 hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        )}
        <div className={cn("min-h-0 flex-1 overflow-y-auto", bodyClassName)}>{children}</div>
      </div>
    </dialog>
  );
}
