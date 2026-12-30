"use client";

import { useSyncExternalStore } from "react";
import { useStore } from "zustand";
import { demoStore, type DemoState } from "@/store/demo-store";

export function useDemoStore<T>(selector: (state: DemoState) => T): T {
  return useStore(demoStore, selector);
}

let hydrationPromise: Promise<void> | null = null;

export function ensureDemoStoreHydrated(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (demoStore.persist.hasHydrated()) return Promise.resolve();
  if (!hydrationPromise) {
    hydrationPromise = Promise.resolve(demoStore.persist.rehydrate())
      .then(() => undefined)
      .catch(() => undefined);
  }
  return hydrationPromise;
}

export function useStoreHydrated(): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      const unsubscribe = demoStore.persist.onFinishHydration(onStoreChange);
      void ensureDemoStoreHydrated();
      return unsubscribe;
    },
    () => demoStore.persist.hasHydrated(),
    () => false,
  );
}

export function StoreHydrator() {
  useStoreHydrated();
  return null;
}
