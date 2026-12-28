/**
 * 리뷰 비즈니스 로직 (DB 작업)
 *
 * - 배송완료된 주문에 들어 있는 상품만 리뷰를 쓸 수 있습니다.
 * - 회원 1명이 상품 1개에 리뷰 1개만 남깁니다. 다시 저장하면 기존 리뷰를 고칩니다.
 * - 수정과 삭제는 항상 로그인한 회원의 id 로 찾으므로 남의 리뷰를 바꿀 수 없습니다.
 */
import { maskAuthorName } from "@/lib/reviews/mask-author-name";
import { ServiceError } from "@/lib/service-error";
import { REVIEW_RATINGS } from "@/lib/validation/review-input";

import type { Queryable } from "@/lib/db-types";
import type { MemberId, MemberStatus } from "@/types/member";
import type { PaginatedResult } from "@/types/pagination";
import type { ProductId } from "@/types/product";
import type {
  MyReview,
  ProductReview,
  RatingCount,
  ReviewEligibility,
  ReviewProduct,
  ReviewRating,
  SaveReviewRequest,
} from "@/types/review";

export const REVIEW_PAGE_SIZE = 5;

interface ReviewRow {
  id: string;
  rating: ReviewRating;
  content: string;
  created_at: Date;
  is_edited: boolean;
}

interface ReviewProductRow {
  product_id: string;
  name: string;
  image_url: string | null;
}

const REVIEW_COLUMNS = `
  r.id, r.rating, r.content, r.created_at, r.updated_at > r.created_at AS is_edited`;

// $1 회원이 $2 상품을 배송완료로 받은 적이 있는지 확인하는 조건
const HAS_DELIVERED_ORDER = `EXISTS (
  SELECT 1
    FROM orders o
    JOIN order_item oi ON oi.order_id = o.id
   WHERE o.member_id = $1::bigint
     AND oi.product_id = $2::text
     AND o.status = 'DELIVERED'
)`;

function toReview(row: ReviewRow): Omit<ProductReview, "authorName"> {
  return {
    id: String(row.id),
    rating: row.rating,
    content: row.content,
    createdAt: row.created_at.toISOString(),
    isEdited: row.is_edited,
  };
}

function toReviewProduct(row: ReviewProductRow): ReviewProduct {
  return { id: row.product_id, name: row.name, imageUrl: row.image_url };
}

// 5점부터 1점까지 순서대로, 리뷰가 없는 별점도 0개로 채워 돌려줍니다.
export async function getRatingCounts(
  db: Queryable,
  productId: ProductId,
): Promise<RatingCount[]> {
  const result = await db.query<{ rating: number; count: string }>(
    "SELECT rating, COUNT(*) AS count FROM review WHERE product_id = $1 GROUP BY rating",
    [productId],
  );

  return REVIEW_RATINGS.map((rating) => ({
    rating,
    count: Number(result.rows.find((row) => row.rating === rating)?.count ?? 0),
  }));
}

/**
 * 상품의 리뷰를 최신순으로 한 페이지 조회합니다.
 * 마지막 페이지를 넘는 번호는 마지막 페이지로 맞춥니다.
 */
export async function listProductReviews(
  db: Queryable,
  { productId, page, totalCount }: { productId: ProductId; page: number; totalCount: number },
): Promise<PaginatedResult<ProductReview>> {
  const lastPage = Math.max(1, Math.ceil(totalCount / REVIEW_PAGE_SIZE));
  const currentPage = Math.min(page, lastPage);

  const result = await db.query<
    ReviewRow & { member_name: string; member_status: MemberStatus }
  >(
    `SELECT ${REVIEW_COLUMNS}, m.name AS member_name, m.status AS member_status
       FROM review r
       JOIN member m ON m.id = r.member_id
      WHERE r.product_id = $1
      ORDER BY r.created_at DESC, r.id DESC
      LIMIT $2 OFFSET $3`,
    [productId, REVIEW_PAGE_SIZE, (currentPage - 1) * REVIEW_PAGE_SIZE],
  );

  return {
    items: result.rows.map((row) => ({
      ...toReview(row),
      authorName: maskAuthorName(row.member_name, row.member_status),
    })),
    page: currentPage,
    limit: REVIEW_PAGE_SIZE,
    totalCount,
  };
}

export async function getReviewEligibility(
  db: Queryable,
  memberId: MemberId,
  productId: ProductId,
): Promise<ReviewEligibility> {
  const result = await db.query<{ is_written: boolean; is_delivered: boolean }>(
    `SELECT EXISTS (
              SELECT 1 FROM review WHERE member_id = $1::bigint AND product_id = $2::text
            ) AS is_written,
            ${HAS_DELIVERED_ORDER} AS is_delivered`,
    [memberId, productId],
  );
  const { is_written: isWritten, is_delivered: isDelivered } = result.rows[0];

  if (isWritten) return "WRITTEN";
  return isDelivered ? "WRITABLE" : "NOT_ALLOWED";
}

// 배송완료됐지만 아직 리뷰를 쓰지 않은 상품을 최근 주문 순서로 돌려줍니다.
export async function listWritableProducts(
  db: Queryable,
  memberId: MemberId,
): Promise<ReviewProduct[]> {
  const result = await db.query<ReviewProductRow>(
    `SELECT p.id AS product_id, p.name, p.image_url
       FROM orders o
       JOIN order_item oi ON oi.order_id = o.id
       JOIN product p ON p.id = oi.product_id
      WHERE o.member_id = $1
        AND o.status = 'DELIVERED'
        AND NOT EXISTS (
          SELECT 1 FROM review r WHERE r.member_id = $1 AND r.product_id = p.id
        )
      GROUP BY p.id, p.name, p.image_url
      ORDER BY MAX(o.ordered_at) DESC, p.id`,
    [memberId],
  );

  return result.rows.map(toReviewProduct);
}

export async function listMyReviews(
  db: Queryable,
  memberId: MemberId,
): Promise<MyReview[]> {
  const result = await db.query<ReviewRow & ReviewProductRow>(
    `SELECT ${REVIEW_COLUMNS}, r.product_id, p.name, p.image_url
       FROM review r
       JOIN product p ON p.id = r.product_id
      WHERE r.member_id = $1
      ORDER BY r.created_at DESC, r.id DESC`,
    [memberId],
  );

  return result.rows.map((row) => ({ ...toReview(row), product: toReviewProduct(row) }));
}

/**
 * 리뷰 저장. 처음이면 새로 쓰고, 이미 쓴 상품이면 고칩니다.
 * 구매 확인과 저장을 한 SQL 로 처리해 확인을 건너뛰는 경로가 없습니다.
 */
export async function saveReview(
  db: Queryable,
  memberId: MemberId,
  { productId, rating, content }: SaveReviewRequest,
): Promise<void> {
  const result = await db.query(
    `INSERT INTO review (member_id, product_id, rating, content)
     SELECT $1::bigint, $2::text, $3::smallint, $4::text
      WHERE ${HAS_DELIVERED_ORDER}
     ON CONFLICT (member_id, product_id)
     DO UPDATE SET rating = EXCLUDED.rating,
                   content = EXCLUDED.content,
                   updated_at = now()
     RETURNING id`,
    [memberId, productId, rating, content],
  );

  if (result.rows.length === 0) {
    throw new ServiceError({
      status: 403,
      code: "REVIEW_NOT_ALLOWED",
      message: "배송이 완료된 상품만 리뷰를 쓸 수 있어요.",
    });
  }
}

export async function deleteReview(
  db: Queryable,
  memberId: MemberId,
  productId: ProductId,
): Promise<void> {
  const result = await db.query(
    "DELETE FROM review WHERE member_id = $1 AND product_id = $2 RETURNING id",
    [memberId, productId],
  );

  if (result.rows.length === 0) {
    throw new ServiceError({
      status: 404,
      code: "REVIEW_NOT_FOUND",
      message: "리뷰를 찾을 수 없어요.",
    });
  }
}
