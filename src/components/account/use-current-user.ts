"use client";

import { useDemoStore, useStoreHydrated } from "@/store/use-demo-store";
import type { DemoUser } from "@/types";

export function useCurrentUser(): { hydrated: boolean; user: DemoUser | null } {
  const hydrated = useStoreHydrated();
  const user = useDemoStore((state) =>
    state.sessionUserId
      ? (state.users.find((entry) => entry.id === state.sessionUserId) ?? null)
      : null,
  );
  return { hydrated, user };
}
