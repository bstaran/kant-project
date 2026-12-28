/**
 * 상품 평점 기준
 *
 * 리뷰가 있으면 리뷰 평균, 없으면 상품에 등록된 평점(product.rating)을 보여 줍니다.
 * 화면, 정렬, 관리자 통계가 서로 다른 평점을 쓰지 않도록 기준을 여기 한 곳에 둡니다.
 */
import type { Product } from "@/types/product";

// product 를 p 로 읽는 쿼리에 붙입니다.
export const REVIEW_SUMMARY_JOIN = `
  LEFT JOIN (
    SELECT product_id,
           ROUND(AVG(rating), 1) AS review_rating,
           COUNT(*) AS review_count
      FROM review
     GROUP BY product_id
  ) rv ON rv.product_id = p.id`;

export const DISPLAY_RATING_SQL = "COALESCE(rv.review_rating, p.rating)";

export function getDisplayRating(
  product: Pick<Product, "rating" | "reviewRating">,
): number | null {
  return product.reviewRating ?? product.rating;
}
