/**
 * 내 리뷰 페이지 /mypage/reviews
 *
 * ?productId= 가 있으면 그 상품의 작성(수정) 폼을 바로 엽니다. (상품 상세, 주문 상세에서 이동)
 */
import Link from "next/link";
import { Suspense } from "react";

import ReviewManager from "@/components/reviews/review-manager";
import { requireUser } from "@/lib/auth";
import { pool } from "@/lib/db";
import { listMyReviews, listWritableProducts } from "@/lib/reviews/review-service";

type MyReviewsPageProps = PageProps<"/mypage/reviews">;

async function MyReviewsSection({
  searchParams,
}: {
  searchParams: MyReviewsPageProps["searchParams"];
}) {
  const { productId } = await searchParams;
  const initialProductId = typeof productId === "string" ? productId : undefined;
  const user = await requireUser(
    initialProductId
      ? `/mypage/reviews?productId=${encodeURIComponent(initialProductId)}`
      : "/mypage/reviews",
  );
  const memberId = String(user.id);
  const [writableProducts, reviews] = await Promise.all([
    listWritableProducts(pool, memberId),
    listMyReviews(pool, memberId),
  ]);

  return (
    <ReviewManager
      key={initialProductId}
      writableProducts={writableProducts}
      reviews={reviews}
      initialProductId={initialProductId}
    />
  );
}

export default function MyReviewsPage({ searchParams }: MyReviewsPageProps) {
  return (
    <main className="account mx-auto max-w-3xl px-6 py-12">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">내 리뷰</h1>
        <Link
          href="/mypage"
          className="text-sm text-gray-600 underline hover:text-gray-900"
        >
          마이페이지로 돌아가기
        </Link>
      </div>
      <Suspense fallback={<p className="text-sm text-gray-500">리뷰를 불러오는 중...</p>}>
        <MyReviewsSection searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
