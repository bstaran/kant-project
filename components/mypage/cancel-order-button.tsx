"use client";

import { useActionState, useState } from "react";
import {
  cancelMyOrderAction,
  type CancelOrderState,
} from "@/app/actions/order-actions";

const INITIAL_STATE: CancelOrderState = {
  error: null,
  success: false,
};

export default function CancelOrderButton({ orderId }: { orderId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(
    cancelMyOrderAction,
    INITIAL_STATE,
  );

  if (state.success) {
    return <p className="text-sm font-medium text-gray-600">취소되었습니다.</p>;
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="rounded border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
      >
        주문 취소
      </button>
    );
  }

  return (
    <div className="mt-2 rounded border border-red-200 bg-red-50 p-3 text-left">
      <p className="text-xs font-medium text-red-900">
        이 주문을 취소하시겠어요? (재고가 복구됩니다.)
      </p>
      {state.error && (
        <p className="mt-1 text-xs text-red-600">{state.error}</p>
      )}
      <div className="mt-2 flex gap-2">
        <form action={formAction}>
          <input type="hidden" name="orderId" value={orderId} />
          <button
            type="submit"
            disabled={isPending}
            className="rounded bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700 disabled:bg-red-400"
          >
            {isPending ? "취소 중..." : "취소 확인"}
          </button>
        </form>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="rounded border border-gray-300 bg-white px-3 py-1 text-xs text-gray-700 hover:bg-gray-50"
        >
          닫기
        </button>
      </div>
    </div>
  );
}