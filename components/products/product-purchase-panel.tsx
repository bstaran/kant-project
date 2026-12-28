"use client";

/**
 * 상품 상세의 수량 선택 + 장바구니 담기 영역 (와이어프레임 3페이지 오른쪽 아래)
 *
 * 수량은 1개부터, 재고와 한 상품 최대 수량(99개) 중 작은 값까지만 고를 수 있습니다.
 * 품절이거나 재고가 0이면 버튼을 막습니다.
 */
import { useState } from "react";

import AddToPackageButton from "@/components/package/add-to-package-button";
import { formatPrice } from "@/lib/format";
import QuantityStepper from "@/components/ui/quantity-stepper";
import WishlistButton from "@/components/wishlist/wishlist-button";
import { MAX_ITEM_QUANTITY } from "@/lib/validation/package-input";

interface ProductPurchasePanelProps {
  productId: string;
  productName: string;
  price: number;
  stock: number;
  isSoldOut: boolean;
}

export default function ProductPurchasePanel({
  productId,
  productName,
  price,
  stock,
  isSoldOut,
}: ProductPurchasePanelProps) {
  const [quantity, setQuantity] = useState(1);
  const maxQuantity = Math.max(1, Math.min(stock, MAX_ITEM_QUANTITY));

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <QuantityStepper
          quantity={quantity}
          onChange={setQuantity}
          max={maxQuantity}
          disabled={isSoldOut}
        />
        <p aria-live="polite" className="flex items-center gap-2 text-sm text-gray-600">
          합계{" "}
          <strong className="text-xl text-gray-900">{formatPrice(price * quantity)}</strong>
        </p>
      </div>

      <div className="flex items-center gap-3">
        <WishlistButton
          productId={productId}
          productName={productName}
          variant="detail"
        />
        <div className="flex-1">
          <AddToPackageButton
            productId={productId}
            quantity={quantity}
            isDisabled={isSoldOut}
          />
        </div>
      </div>
      <p className="text-center text-xs text-gray-600">
        로그인하지 않았다면 로그인 화면으로 이동해요.
      </p>
    </div>
  );
}
