"use client";

import { Star } from "lucide-react";
import { useId, useState } from "react";

import { saveReviewAction } from "@/app/actions/review-actions";
import { useToast } from "@/components/common/toast-provider";
import Button from "@/components/ui/button";
import { MAX_REVIEW_LENGTH } from "@/lib/validation/review-input";

import type { FormEvent } from "react";
import type { MyReview, ReviewProduct, ReviewRating } from "@/types/review";

const RATING_LABELS: Record<ReviewRating, string> = {
  1: "별로예요",
  2: "아쉬워요",
  3: "보통이에요",
  4: "좋아요",
  5: "아주 좋아요",
};
const RATING_OPTIONS: ReviewRating[] = [1, 2, 3, 4, 5];

interface ReviewFormProps {
  product: ReviewProduct;
  review?: MyReview;
  onClose: () => void;
}

export default function ReviewForm({ product, review, onClose }: ReviewFormProps) {
  const { showToast } = useToast();
  const fieldId = useId();
  const [rating, setRating] = useState<ReviewRating | null>(review?.rating ?? null);
  const [content, setContent] = useState(review?.content ?? "");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (rating === null) {
      setError("별점을 선택해 주세요.");
      return;
    }

    if (content.trim() === "") {
      setError("리뷰 내용을 입력해 주세요.");
      return;
    }

    setError("");
    setIsSaving(true);

    try {
      const result = await saveReviewAction({ productId: product.id, rating, content });

      if (result.ok) {
        showToast({ message: review ? "리뷰를 수정했어요" : "리뷰를 등록했어요" });
        onClose();
      } else {
        setError(result.message);
      }
    } catch {
      setError("요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label={`${product.name} 리뷰`}
      className="mt-4 space-y-4"
    >
      <fieldset>
        <legend className="mb-1 text-sm font-semibold">별점</legend>
        <div className="flex flex-wrap items-center gap-x-3">
          <div className="grid w-full max-w-[220px] grid-cols-5">
            {RATING_OPTIONS.map((option) => (
              <label
                key={option}
                className="relative grid h-11 cursor-pointer place-items-center rounded-xl has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-[var(--focus)]"
              >
                <input
                  type="radio"
                  name={`${fieldId}-rating`}
                  value={option}
                  checked={rating === option}
                  onChange={() => {
                    setRating(option);
                    setError("");
                  }}
                  aria-label={`${option}점, ${RATING_LABELS[option]}`}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
                <Star
                  size={32}
                  fill={rating !== null && option <= rating ? "#ffb626" : "#e6e0da"}
                  stroke="none"
                  aria-hidden="true"
                />
              </label>
            ))}
          </div>
          <span className="text-sm text-gray-600" aria-hidden="true">
            {rating === null ? "별을 눌러 주세요" : `${rating}점, ${RATING_LABELS[rating]}`}
          </span>
        </div>
      </fieldset>

      <div className="field">
        <label htmlFor={`${fieldId}-content`}>리뷰 내용</label>
        <textarea
          id={`${fieldId}-content`}
          value={content}
          onChange={(event) => {
            setContent(event.target.value);
            setError("");
          }}
          maxLength={MAX_REVIEW_LENGTH}
          rows={4}
          placeholder="크기, 품질, 사용감을 알려 주세요."
          aria-describedby={`${fieldId}-count`}
          className="control"
        />
        <span id={`${fieldId}-count`} className="field-hint">
          {content.length} / {MAX_REVIEW_LENGTH}자
        </span>
      </div>

      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" size="sm" busy={isSaving}>
          {isSaving ? "저장 중..." : review ? "수정하기" : "등록하기"}
        </Button>
        <Button variant="outline" size="sm" onClick={onClose} disabled={isSaving}>
          취소
        </Button>
      </div>
    </form>
  );
}
