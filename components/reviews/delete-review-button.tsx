"use client";

import { useState } from "react";

import { deleteReviewAction } from "@/app/actions/review-actions";
import { useToast } from "@/components/common/toast-provider";
import Button from "@/components/ui/button";

import type { ReviewProduct } from "@/types/review";

export default function DeleteReviewButton({ product }: { product: ReviewProduct }) {
  const { showToast } = useToast();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDeleteClick() {
    setIsDeleting(true);

    try {
      const result = await deleteReviewAction(product.id);
      showToast(
        result.ok
          ? { message: "리뷰를 삭제했어요" }
          : { message: result.message, variant: "error" },
      );
    } catch {
      showToast({ message: "요청을 처리하지 못했어요.", variant: "error" });
    } finally {
      setIsDeleting(false);
      setIsConfirming(false);
    }
  }

  if (!isConfirming) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsConfirming(true)}
        aria-label={`${product.name} 리뷰 삭제`}
      >
        삭제
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm">리뷰를 삭제할까요?</span>
      <Button variant="danger" size="sm" onClick={handleDeleteClick} busy={isDeleting}>
        삭제하기
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsConfirming(false)}
        disabled={isDeleting}
      >
        취소
      </Button>
    </div>
  );
}
