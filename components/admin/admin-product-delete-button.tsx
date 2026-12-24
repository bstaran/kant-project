"use client";

import { useTransition } from "react";
import { deleteProductAction } from "@/app/actions/admin-product-actions";

interface Props {
  productId: string;
  productName: string;
}

export default function AdminProductDeleteButton({
  productId,
  productName,
}: Props) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    const confirmed = window.confirm(
      `"${productName}" 상품을 삭제하시겠습니까?`,
    );

    if (!confirmed) return;

    startTransition(async () => {
      try {
        const result = await deleteProductAction(productId);

        if (!result.ok) {
          window.alert("상품을 삭제할 수 없습니다.");
          return;
        }

        window.alert("상품이 삭제되었습니다.");
      } catch {
        window.alert("상품 삭제 중 오류가 발생했습니다.");
      }
    });
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isPending}
      className="rounded border border-red-300 px-3 py-1.5
                 text-red-600 hover:bg-red-50
                 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isPending ? "삭제 중..." : "삭제"}
    </button>
  );
}
