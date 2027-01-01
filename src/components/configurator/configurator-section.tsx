"use client";

import dynamic from "next/dynamic";

const DistributionConfigurator = dynamic(
  () => import("@/components/configurator/distribution-configurator"),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[680px] items-center justify-center rounded-[26px] border border-white/15 bg-white p-6 shadow-[0_40px_90px_-36px_rgba(3,12,26,0.7)]">
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="relative flex size-14 items-center justify-center">
            <span className="absolute inset-0 motion-safe:animate-ping rounded-2xl bg-volt/20" aria-hidden="true" />
            <span className="relative flex size-12 items-center justify-center rounded-xl bg-ink text-aqua">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M13 2 4.5 13.5H11l-1 8.5 8.5-11.5H12l1-8.5Z" fill="currentColor" />
              </svg>
            </span>
          </span>
          <div>
            <p className="font-display text-lg font-semibold tracking-[-0.02em] text-ink">
              Preparing the workbench…
            </p>
            <p className="mt-1 text-xs text-slate-600">Loading the interactive 3D panel preview.</p>
          </div>
        </div>
      </div>
    ),
  },
);

export function ConfiguratorWorkbench() {
  return <DistributionConfigurator />;
}
