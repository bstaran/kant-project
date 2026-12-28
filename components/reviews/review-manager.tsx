"use client";

/**
 * 내 리뷰 화면의 "작성할 수 있는 리뷰"와 "내가 쓴 리뷰" 목록
 *
 * 등록하면 상품이 위 목록에서 아래 목록으로 옮겨 가므로, 열린 폼을 여기 한 곳에서 관리합니다.
 */
import Link from "next/link";
import { useState } from "react";

import ProductPhoto from "@/components/products/product-photo";
import Button from "@/components/ui/button";

import type { ReactNode } from "react";
import type { ProductId } from "@/types/product";
import type { MyReview, ReviewProduct } from "@/types/review";

import DeleteReviewButton from "./delete-review-button";
import ReviewDate from "./review-date";
import ReviewForm from "./review-form";
import StarRating from "./star-rating";

function ReviewProductRow({
  product,
  children,
}: {
  product: ReviewProduct;
  children: ReactNode;
}) {
  return (
    <li className="flex gap-4 py-5">
      <div className="w-20 shrink-0">
        <ProductPhoto src={product.imageUrl} name={product.name} />
      </div>
      <div className="min-w-0 flex-1">
        <Link
          href={`/products/${encodeURIComponent(product.id)}`}
          className="font-semibold hover:underline"
        >
          {product.name}
        </Link>
        {children}
      </div>
    </li>
  );
}

interface ReviewManagerProps {
  writableProducts: ReviewProduct[];
  reviews: MyReview[];
  initialProductId?: ProductId;
}

export default function ReviewManager({
  writableProducts,
  reviews,
  initialProductId,
}: ReviewManagerProps) {
  const [openProductId, setOpenProductId] = useState<ProductId | null>(
    initialProductId ?? null,
  );
  const handleFormClose = () => setOpenProductId(null);

  return (
    <>
      <section className="mb-8 border border-gray-200">
        <h2 className="text-lg font-semibold">
          작성할 수 있는 리뷰 {writableProducts.length}개
        </h2>
        {writableProducts.length === 0 ? (
          <p className="mt-3 text-sm text-gray-600">
            배송이 완료된 상품이 생기면 여기에 표시돼요.
          </p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {writableProducts.map((product) => (
              <ReviewProductRow key={product.id} product={product}>
                {openProductId === product.id ? (
                  <ReviewForm product={product} onClose={handleFormClose} />
                ) : (
                  <div className="mt-3">
                    <Button
                      size="sm"
                      onClick={() => setOpenProductId(product.id)}
                      aria-label={`${product.name} 리뷰 쓰기`}
                    >
                      리뷰 쓰기
                    </Button>
                  </div>
                )}
              </ReviewProductRow>
            ))}
          </ul>
        )}
      </section>

      <section className="border border-gray-200">
        <h2 className="text-lg font-semibold">내가 쓴 리뷰 {reviews.length}개</h2>
        {reviews.length === 0 ? (
          <p className="mt-3 text-sm text-gray-600">아직 쓴 리뷰가 없어요.</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {reviews.map((review) => (
              <ReviewProductRow key={review.id} product={review.product}>
                {openProductId === review.product.id ? (
                  <ReviewForm
                    product={review.product}
                    review={review}
                    onClose={handleFormClose}
                  />
                ) : (
                  <>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3">
                      <StarRating rating={review.rating} />
                      <ReviewDate createdAt={review.createdAt} isEdited={review.isEdited} />
                    </div>
                    <p className="mt-2 whitespace-pre-line break-words text-gray-700">
                      {review.content}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setOpenProductId(review.product.id)}
                        aria-label={`${review.product.name} 리뷰 수정`}
                      >
                        수정
                      </Button>
                      <DeleteReviewButton product={review.product} />
                    </div>
                  </>
                )}
              </ReviewProductRow>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
