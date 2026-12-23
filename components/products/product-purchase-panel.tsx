"use client";

/**
 * 상품 상세의 수량 선택 + 장바구니 담기 영역 (와이어프레임 3페이지 오른쪽 아래)
 *
 * 수량은 1개부터, 재고와 한 상품 최대 수량(99개) 중 작은 값까지만 고를 수 있습니다.
 * 품절이거나 재고가 0이면 버튼을 막습니다.
 */
import { useState } from "react";

import AddToPackageButton from "@/components/package/add-to-package-button";
import { MAX_ITEM_QUANTITY } from "@/lib/validation/package-input";

interface ProductPurchasePanelProps {
  productId: string;
  stock: number;
  isSoldOut: boolean;
}

export default function ProductPurchasePanel({
  productId,
  stock,
  isSoldOut,
}: ProductPurchasePanelProps) {
  const [quantity, setQuantity] = useState(1);
  const maxQuantity = Math.max(1, Math.min(stock, MAX_ITEM_QUANTITY));

  function handleQuantityChange(nextQuantity: number) {
    setQuantity(Math.min(Math.max(nextQuantity, 1), maxQuantity));
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex items-center gap-3 text-sm">
        <span className="w-16 text-gray-500">수량</span>
        <button
          type="button"
          aria-label="수량 빼기"
          onClick={() => handleQuantityChange(quantity - 1)}
          disabled={isSoldOut || quantity <= 1}
          className="h-8 w-8 rounded border border-gray-300 disabled:opacity-40"
        >
          -
        </button>
        <span aria-live="polite" className="w-8 text-center">
          {quantity}
        </span>
        <button
          type="button"
          aria-label="수량 더하기"
          onClick={() => handleQuantityChange(quantity + 1)}
          disabled={isSoldOut || quantity >= maxQuantity}
          className="h-8 w-8 rounded border border-gray-300 disabled:opacity-40"
        >
          +
        </button>
      </div>

      <AddToPackageButton productId={productId} quantity={quantity} isDisabled={isSoldOut} />
      <p className="text-xs text-gray-500">로그인하지 않았다면 로그인 화면으로 이동해요.</p>
    </div>
  );
}
