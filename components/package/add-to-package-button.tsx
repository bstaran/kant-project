"use client";

/**
 * "장바구니에 담기" 버튼 컴포넌트
 *
 * 상품 상세 구매 영역과 목록의 빠른 담기에 사용합니다.
 *   <AddToPackageButton productId={product.id} quantity={quantity} isDisabled={isSoldOut} />
 *
 * Server Action 으로 DB 에 담습니다. 성공하면 헤더의 개수도 함께 갱신됩니다.
 * 로그인하지 않았으면(401) 로그인 화면으로 보냅니다. (와이어프레임 3페이지 안내 문구)
 */
import { LoaderCircle, ShoppingBag, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { addPackageItemAction } from "@/app/actions/package-actions";
import Button from "@/components/ui/button";
import { useToast } from "@/components/common/toast-provider";

interface AddToPackageButtonProps {
  productId: string;
  quantity?: number;
  isDisabled?: boolean;
  compactLabel?: string;
}

export default function AddToPackageButton({
  productId,
  quantity = 1,
  isDisabled = false,
  compactLabel,
}: AddToPackageButtonProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isAdding, setIsAdding] = useState(false);

  async function handleAddClick() {
    setIsAdding(true);

    try {
      const result = await addPackageItemAction({ productId, quantity });

      if (result.ok) {
        showToast({
          message: "자취 패키지에 담았습니다",
          link: { href: "/package", label: "장바구니 보기" },
        });
      } else if (result.status === 401) {
        router.push("/login");
      } else {
        showToast({ message: result.message, variant: "error" });
      }
    } catch {
      showToast({ message: "요청을 처리하지 못했어요.", variant: "error" });
    } finally {
      setIsAdding(false);
    }
  }

  if (compactLabel) {
    return (
      <button
        type="button"
        onClick={handleAddClick}
        disabled={isAdding || isDisabled}
        className="quick-add"
        aria-label={`${compactLabel} 장바구니에 담기`}
        aria-busy={isAdding}
      >
        {isAdding ? (
          <LoaderCircle className="animate-spin" size={20} />
        ) : (
          <>
            <ShoppingBag size={21} />
            <Plus size={13} strokeWidth={3} />
          </>
        )}
      </button>
    );
  }
  return (
    <Button
      size="lg"
      className="w-full"
      onClick={handleAddClick}
      busy={isAdding}
      disabled={isDisabled}
    >
      {isAdding ? "담는 중..." : "장바구니에 담기"}
    </Button>
  );
}
