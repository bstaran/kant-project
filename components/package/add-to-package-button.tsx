"use client";

/**
 * "장바구니에 담기" 버튼 컴포넌트
 *
 * 상품 상세 페이지(팀원 담당)에 아래처럼 붙여서 쓰면 됩니다.
 *   <AddToPackageButton productId={product.sourceId} quantity={quantity} />
 *
 * POST /api/package 로 담고, 성공하면 헤더 배지에 알립니다.
 */
import { useState } from "react";

import { getErrorMessage, requestJson } from "@/lib/api-client";

import { notifyPackageChanged } from "./package-events";

interface AddToPackageButtonProps {
  productId: string;
  quantity?: number;
}

// 상품 상세 화면의 "장바구니에 담기" 버튼에 붙여 쓰는 컴포넌트
export default function AddToPackageButton({
  productId,
  quantity = 1,
}: AddToPackageButtonProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [message, setMessage] = useState("");

  async function handleAddClick() {
    setIsAdding(true);
    setMessage("");

    try {
      await requestJson("/api/package", {
        method: "POST",
        body: { productId, quantity },
      });
      notifyPackageChanged();
      setMessage("패키지에 담았어요.");
    } catch (error) {
      setMessage(getErrorMessage(error));
    } finally {
      setIsAdding(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleAddClick}
        disabled={isAdding}
        className="w-full rounded bg-gray-800 px-5 py-3 text-sm text-white hover:bg-gray-700 disabled:opacity-50"
      >
        {isAdding ? "담는 중..." : "장바구니에 담기"}
      </button>
      {message && <p className="mt-2 text-sm text-gray-600">{message}</p>}
    </div>
  );
}
