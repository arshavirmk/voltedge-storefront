import type { Metadata } from "next";
import { Suspense } from "react";
import {
  OrderConfirmation,
  OrderConfirmationSkeleton,
} from "@/components/checkout/order-confirmation";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Order confirmed",
  description: "Your VoltEdge demo order confirmation. No payment was collected and nothing will ship.",
  path: "/order-confirmation",
  noindex: true,
});

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<OrderConfirmationSkeleton />}>
      <OrderConfirmation />
    </Suspense>
  );
}
