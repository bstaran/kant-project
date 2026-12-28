"use client";

/**
 * 하트(찜) 버튼. 상품 카드와 상품 상세에서 함께 씁니다.
 *
 * 누르면 결과를 기다리지 않고 하트를 먼저 바꾸고, 실패하면 원래 상태로 돌아갑니다.
 * 로그인하지 않았으면(401) 로그인 화면으로 보내고, 로그인 후 보던 화면으로 돌아옵니다.
 */
import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { Suspense, useOptimistic, useTransition } from "react";

import { setWishlistAction } from "@/app/actions/wishlist-actions";
import { useToast } from "@/components/common/toast-provider";

import { useWishlistProductIds } from "./wishlist-provider";

interface WishlistButtonProps {
  productId: string;
  productName: string;
  variant?: "card" | "detail";
}

function WishlistToggle({ productId, productName, variant = "card" }: WishlistButtonProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [, startTransition] = useTransition();
  const savedIsWished = useWishlistProductIds().includes(productId);
  const [isWished, setIsWished] = useOptimistic(savedIsWished);

  function handleClick() {
    const nextIsWished = !isWished;

    startTransition(async () => {
      setIsWished(nextIsWished);

      try {
        const result = await setWishlistAction(productId, nextIsWished);

        if (result.ok) {
          if (nextIsWished) {
            showToast({
              message: "찜한 상품에 담았어요",
              link: { href: "/mypage/wishlist", label: "찜 목록 보기" },
            });
          }
        } else if (result.status === 401) {
          const currentPath = `${window.location.pathname}${window.location.search}`;
          router.push(`/login?next=${encodeURIComponent(currentPath)}`);
        } else {
          showToast({ message: result.message, variant: "error" });
        }
      } catch {
        showToast({ message: "요청을 처리하지 못했어요.", variant: "error" });
      }
    });
  }

  return (
    <button
      type="button"
      className={`wish-button wish-${variant}`}
      onClick={handleClick}
      aria-pressed={isWished}
      aria-label={`${productName} 찜하기`}
    >
      <Heart size={variant === "detail" ? 24 : 21} aria-hidden="true" />
    </button>
  );
}

export default function WishlistButton(props: WishlistButtonProps) {
  const { variant = "card" } = props;

  return (
    <Suspense
      fallback={
        <span className={`wish-button wish-${variant}`} aria-hidden="true">
          <Heart size={variant === "detail" ? 24 : 21} />
        </span>
      }
    >
      <WishlistToggle {...props} />
    </Suspense>
  );
}
