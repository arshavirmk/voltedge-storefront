import type { DemoUser, SavedAddress } from "@/types";
import { createDemoPasswordDigest, normalizeEmail } from "@/lib/account";

export const DEMO_EMAIL = "demo@voltedge.example";
export const DEMO_PASSWORD = "VoltDemo2026!";
export const DEMO_USER_ID = "usr_demo";

export const ADMIN_EMAIL = "admin@voltedge.example";
export const ADMIN_PASSWORD = "AdminDemo2026!";
export const ADMIN_PASSWORD_DIGEST = createDemoPasswordDigest(ADMIN_PASSWORD);

export const DEMO_ADDRESSES: SavedAddress[] = [
  {
    id: "addr_demo_home",
    label: "Home",
    fullName: "Alex Morgan",
    phone: "(206) 555-0142",
    street: "4821 Harbor Avenue SW",
    city: "Seattle",
    state: "WA",
    postalCode: "98116",
    country: "United States",
    isDefault: true,
  },
  {
    id: "addr_demo_warehouse",
    label: "Warehouse",
    fullName: "Alex Morgan",
    phone: "(206) 555-0142",
    street: "2200 Westlake Industrial Way, Suite B",
    city: "Seattle",
    state: "WA",
    postalCode: "98134",
    country: "United States",
    isDefault: false,
  },
];

export function createSeedUsers(): DemoUser[] {
  return [
    {
      id: DEMO_USER_ID,
      name: "Alex Morgan",
      email: normalizeEmail(DEMO_EMAIL),
      phone: "(206) 555-0142",
      passwordDigest: createDemoPasswordDigest(DEMO_PASSWORD),
      addresses: DEMO_ADDRESSES.map((address) => ({ ...address })),
      createdAt: "2026-05-14T09:00:00.000Z",
    },
  ];
}

export const COUNTRIES = [
  "United States",
  "Canada",
  "United Kingdom",
  "Australia",
  "Germany",
  "United Arab Emirates",
] as const;
