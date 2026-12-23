"use client";

/**
 * "장바구니에 담기" 버튼 컴포넌트
 *
 * 상품 상세 화면의 구매 영역(components/products/product-purchase-panel.tsx)에서 씁니다.
 *   <AddToPackageButton productId={product.id} quantity={quantity} isDisabled={isSoldOut} />
 *
 * Server Action 으로 DB 에 담습니다. 성공하면 헤더의 개수도 함께 갱신됩니다.
 * 로그인하지 않았으면(401) 로그인 화면으로 보냅니다. (와이어프레임 3페이지 안내 문구)
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { addPackageItemAction } from "@/app/actions/package-actions";

interface AddToPackageButtonProps {
  productId: string;
  quantity?: number;
  isDisabled?: boolean;
}

export default function AddToPackageButton({
  productId,
  quantity = 1,
  isDisabled = false,
}: AddToPackageButtonProps) {
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(false);
  const [message, setMessage] = useState("");
  const [isAdded, setIsAdded] = useState(false);

  async function handleAddClick() {
    setIsAdding(true);
    setMessage("");
    setIsAdded(false);

    try {
      const result = await addPackageItemAction({ productId, quantity });

      if (result.ok) {
        setIsAdded(true);
        setMessage(`패키지에 ${quantity}개 담았어요.`);
      } else if (result.status === 401) {
        router.push("/login");
      } else {
        setMessage(result.message);
      }
    } catch {
      setMessage("요청을 처리하지 못했어요.");
    } finally {
      setIsAdding(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleAddClick}
        disabled={isAdding || isDisabled}
        className="w-full rounded bg-gray-800 px-5 py-3 text-sm text-white hover:bg-gray-700 disabled:opacity-50"
      >
        {isAdding ? "담는 중..." : "장바구니에 담기"}
      </button>

      {message && (
        <p role="status" className="mt-2 text-sm text-gray-600">
          {message}{" "}
          {isAdded && (
            <Link href="/package" className="underline">
              장바구니 보기
            </Link>
          )}
        </p>
      )}
    </div>
  );
}
