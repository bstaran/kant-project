"use client";

import { useState } from "react";

import { useToast } from "@/components/common/toast-provider";
import { OrderStatusBadge } from "@/components/ui/badge";
import Modal from "@/components/ui/modal";
import { formatOrderNumber } from "@/lib/format-order";
import { getNextOrderStatuses, ORDER_STATUS_LABELS } from "@/lib/order-status";
import type { ActionResult } from "@/types/action";
import type { OrderId, OrderStatus } from "@/types/order";

type OrderStatusModalProps = {
  orderId: OrderId;
  status: OrderStatus;
  onSave: (status: OrderStatus) => Promise<ActionResult>;
  onClose: () => void;
};

export default function OrderStatusModal({
  orderId,
  status,
  onSave,
  onClose,
}: OrderStatusModalProps) {
  const [selected, setSelected] = useState<OrderStatus | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { showToast } = useToast();
  const options = getNextOrderStatuses(status);
  const cancelling = selected === "CANCELLED";

  async function save() {
    if (busy || !selected || !options.includes(selected)) return;
    if (cancelling && !confirmCancel) {
      setConfirmCancel(true);
      return;
    }

    setBusy(true);
    setError("");
    try {
      const result = await onSave(selected);
      if (result.ok) {
        onClose();
        showToast({ message: `주문을 "${ORDER_STATUS_LABELS[selected]}" 상태로 바꿨어요.` });
      } else if (result.status === 409) {
        onClose();
        showToast({ message: result.message, variant: "error" });
      } else {
        setError(result.message);
      }
    } catch {
      setError("요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      title={confirmCancel ? "주문을 취소할까요?" : "주문 상태 변경"}
      onClose={onClose}
      onConfirm={save}
      confirmLabel={confirmCancel ? "주문 취소" : cancelling ? "다음" : "상태 저장"}
      disabled={!selected || !options.includes(selected)}
      busy={busy}
      danger={confirmCancel}
    >
      <div className="flex items-center justify-between rounded-xl bg-gray-100 px-4 py-3">
        <strong>주문번호 {formatOrderNumber(orderId)}</strong>
        <OrderStatusBadge status={status} />
      </div>
      {confirmCancel ? (
        <p role="alert" className="text-sm text-(--danger)">
          주문을 취소하면 상품 재고가 복구돼요. 취소한 주문은 되돌릴 수 없어요.
        </p>
      ) : (
        <fieldset className="grid gap-2" disabled={busy}>
          <legend className="mb-2 text-sm font-semibold">변경할 상태</legend>
          {options.map((option) => (
            <label
              key={option}
              className="flex cursor-pointer items-center gap-3 rounded-xl border
                border-(--border) px-4 py-3 transition-colors hover:bg-(--warm)
                has-checked:bg-(--selection)"
            >
              <input
                type="radio"
                name="order-status"
                checked={selected === option}
                onChange={() => {
                  setSelected(option);
                  setError("");
                }}
              />
              <OrderStatusBadge status={option} />
            </label>
          ))}
        </fieldset>
      )}
      {error && <p role="alert" className="field-error">{error}</p>}
    </Modal>
  );
}
