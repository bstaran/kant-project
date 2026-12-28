/**
 * 상품 상세의 리뷰 영역: 평균, 별점 분포, 최신순 목록, 리뷰 쓰기 안내
 */
import Link from "next/link";
import { Suspense } from "react";

import Pagination from "@/components/products/pagination";
import { getSessionUser } from "@/lib/auth";
import { pool } from "@/lib/db";
import {
  getRatingCounts,
  getReviewEligibility,
  listProductReviews,
} from "@/lib/reviews/review-service";
import { parseReviewPage } from "@/lib/validation/review-input";

import type { SearchParamsInput } from "@/lib/validation/product-input";
import type { ProductId } from "@/types/product";
import type { RatingCount } from "@/types/review";

import ReviewDate from "./review-date";
import StarRating from "./star-rating";

function RatingSummary({
  counts,
  totalCount,
}: {
  counts: RatingCount[];
  totalCount: number;
}) {
  const sum = counts.reduce((total, { rating, count }) => total + rating * count, 0);
  // toFixed 는 4.35 를 4.3 으로 내려 DB 의 ROUND(4.4)와 달라지므로 먼저 반올림합니다.
  const average = Math.round((sum * 10) / totalCount) / 10;

  return (
    <div className="mt-5 flex flex-col gap-6 rounded-3xl bg-[var(--warm)] p-6 sm:flex-row sm:items-center sm:gap-10">
      <p className="text-center sm:min-w-32">
        <span className="sr-only">리뷰 평균 평점</span>
        <strong className="block text-4xl font-extrabold">{average.toFixed(1)}</strong>
        <span className="text-sm text-gray-600">5점 만점, 리뷰 {totalCount}개</span>
      </p>
      <ul className="flex-1 space-y-1.5" aria-label="별점별 리뷰 개수">
        {counts.map(({ rating, count }) => (
          <li key={rating} className="flex items-center gap-3 text-sm">
            <span className="w-7 shrink-0">{rating}점</span>
            <span
              className="h-2 flex-1 overflow-hidden rounded-full bg-white"
              aria-hidden="true"
            >
              <span
                className="block h-full rounded-full bg-[#ffb626]"
                style={{ width: `${(count / totalCount) * 100}%` }}
              />
            </span>
            <span className="w-10 shrink-0 text-right tabular-nums">{count}개</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function WriteReviewGuide({ productId }: { productId: ProductId }) {
  const user = await getSessionUser();
  const eligibility = user
    ? await getReviewEligibility(pool, String(user.id), productId).catch(() => null)
    : "NOT_ALLOWED";

  if (eligibility === null) return null;

  if (eligibility === "NOT_ALLOWED") {
    return (
      <p className="text-sm text-gray-600">배송이 완료된 상품만 리뷰를 쓸 수 있어요.</p>
    );
  }

  return (
    <Link
      href={`/mypage/reviews?productId=${encodeURIComponent(productId)}`}
      className="action action-outline action-sm"
    >
      {eligibility === "WRITTEN" ? "내 리뷰 수정" : "리뷰 쓰기"}
    </Link>
  );
}

async function ReviewList({
  productId,
  searchParams,
}: {
  productId: ProductId;
  searchParams: Promise<SearchParamsInput>;
}) {
  const params = await searchParams;
  const counts = await getRatingCounts(pool, productId).catch(() => null);

  if (!counts) {
    return <p className="mt-4 text-sm text-gray-600">리뷰를 불러오지 못했어요.</p>;
  }

  const totalCount = counts.reduce((total, { count }) => total + count, 0);

  if (totalCount === 0) {
    return (
      <p className="mt-4 text-sm text-gray-600">
        아직 리뷰가 없어요. 리뷰가 등록되기 전에는 상품에 등록된 평점을 보여 드려요.
      </p>
    );
  }

  const reviews = await listProductReviews(pool, {
    productId,
    page: parseReviewPage(params),
    totalCount,
  }).catch(() => null);

  return (
    <>
      <RatingSummary counts={counts} totalCount={totalCount} />
      {reviews ? (
        <>
          <ul className="mt-4 divide-y divide-gray-200">
            {reviews.items.map((review) => (
              <li key={review.id} className="py-5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <StarRating rating={review.rating} />
                  <b className="text-sm">{review.authorName}</b>
                  <ReviewDate createdAt={review.createdAt} isEdited={review.isEdited} />
                </div>
                <p className="mt-2 whitespace-pre-line break-words text-gray-700">
                  {review.content}
                </p>
              </li>
            ))}
          </ul>
          <Pagination
            basePath={`/products/${encodeURIComponent(productId)}`}
            searchParams={params}
            page={reviews.page}
            limit={reviews.limit}
            totalCount={reviews.totalCount}
            hash="reviews"
          />
        </>
      ) : (
        <p className="mt-4 text-sm text-gray-600">리뷰를 불러오지 못했어요.</p>
      )}
    </>
  );
}

export default function ProductReviews(props: {
  productId: ProductId;
  searchParams: Promise<SearchParamsInput>;
}) {
  return (
    <section
      id="reviews"
      className="mt-12 scroll-mt-6 border-t border-gray-200 pt-6"
      aria-labelledby="reviews-title"
    >
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-3">
        <h2 id="reviews-title" className="text-lg font-semibold">
          상품 리뷰
        </h2>
        <Suspense fallback={null}>
          <WriteReviewGuide productId={props.productId} />
        </Suspense>
      </div>
      <Suspense
        fallback={<p className="mt-4 text-sm text-gray-600">리뷰를 불러오는 중이에요.</p>}
      >
        <ReviewList {...props} />
      </Suspense>
    </section>
  );
}
