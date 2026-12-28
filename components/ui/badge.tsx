import { Ban, CreditCard, PackageCheck, Truck } from "lucide-react";

import { ORDER_STATUS_LABELS } from "@/lib/order-status";
import type { OrderStatus } from "@/types/order";

type Tone = "success" | "info" | "warning" | "danger" | "neutral";

const ORDER_APPEARANCE = {
  PAID: { tone: "warning", icon: CreditCard },
  SHIPPING: { tone: "info", icon: Truck },
  DELIVERED: { tone: "success", icon: PackageCheck },
  CANCELLED: { tone: "neutral", icon: Ban },
} as const;

export function Badge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={`status-badge badge-${tone}`}>{children}</span>;
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { tone, icon: Icon } = ORDER_APPEARANCE[status];
  return (
    <Badge tone={tone}>
      <Icon size={14} aria-hidden="true" />
      {ORDER_STATUS_LABELS[status]}
    </Badge>
  );
}
