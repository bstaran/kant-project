"use client";

import { useState } from "react";

import type { Product } from "@/types/product";

interface AddToPackageButtonProps {
  product: Product;
}

export default function AddToPackageButton({
  product,
}: AddToPackageButtonProps) {
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");

  const isSoldOut = product.status === "SOLD_OUT" || product.stock <= 0;

  const totalPrice = product.price * quantity;

  function decreaseQuantity() {
    setQuantity((prev) => Math.max(1, prev - 1));
    setMessage("");
  }

  function increaseQuantity() {
    setQuantity((prev) => Math.min(product.stock, prev + 1));
    setMessage("");
  }

  function handleAddToPackage() {
    if (isSoldOut) return;

    // TODO: 로그인 확인 및 패키지 API 연동
    setMessage(
      `${product.name} ${quantity}개 선택 완료. ` +
        "패키지 담기 기능은 API 연동 후 이용할 수 있습니다.",
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">수량</span>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={decreaseQuantity}
            disabled={quantity <= 1 || isSoldOut}
            aria-label="수량 감소"
            className="h-10 w-10 rounded border disabled:opacity-40"
          >
            -
          </button>

          <span className="min-w-6 text-center">
            {isSoldOut ? 0 : quantity}
          </span>

          <button
            type="button"
            onClick={increaseQuantity}
            disabled={quantity >= product.stock || isSoldOut}
            aria-label="수량 증가"
            className="h-10 w-10 rounded border disabled:opacity-40"
          >
            +
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between border-t pt-4">
        <span className="font-medium">총 상품 금액</span>

        <strong className="text-2xl">
          {(isSoldOut ? 0 : totalPrice).toLocaleString("ko-KR")}원
        </strong>
      </div>

      <button
        type="button"
        onClick={handleAddToPackage}
        disabled={isSoldOut}
        className="w-full rounded-md bg-neutral-800 py-4 font-medium text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:bg-gray-400"
      >
        {isSoldOut ? "품절된 상품입니다" : "내 자취 패키지에 담기"}
      </button>

      {message && (
        <p role="status" className="rounded border bg-gray-50 p-3 text-sm">
          {message}
        </p>
      )}
    </div>
  );
}
