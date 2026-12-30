"use client";

import { useDemoStore, useStoreHydrated } from "@/store/use-demo-store";

export function useAdminSession(): { hydrated: boolean; adminSession: boolean } {
  const hydrated = useStoreHydrated();
  const adminSession = useDemoStore((state) => state.adminSession);
  return { hydrated, adminSession };
}
