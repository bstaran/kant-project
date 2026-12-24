"use client";

import { useTransition } from "react";
import { toggleProductStatusAction } from "@/app/actions/admin-product-actions";
import type { ProductStatus } from "@/types/product";

interface Props {
  productId: string;
  status: ProductStatus;
  stock: number;
}

export default function AdminProductStatusToggle({
  productId,
  status,
  stock,
}: Props) {
  const [isPending, startTransition] = useTransition();

  const isSoldOut = status === "SOLD_OUT" || stock <= 0;
  const isDisabled = isPending || stock <= 0;

  function handleToggle() {
    startTransition(async () => {
      try {
        const result = await toggleProductStatusAction(productId);

        if (!result.ok) {
          window.alert("판매 상태를 변경할 수 없습니다.");
        }
      } catch {
        window.alert("판매 상태 변경 중 오류가 발생했습니다.");
      }
    });
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isDisabled}
      title={stock <= 0 ? "재고를 추가한 후 판매할 수 있습니다." : undefined}
      className={`rounded border px-3 py-1.5 text-xs font-medium
        disabled:cursor-not-allowed disabled:opacity-50 ${
          isSoldOut
            ? "border-green-300 text-green-700 hover:bg-green-50"
            : "border-red-300 text-red-700 hover:bg-red-50"
        }`}
    >
      {isPending ? "변경 중..." : isSoldOut ? "판매 재개" : "품절 처리"}
    </button>
  );
}
