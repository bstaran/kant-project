/**
 * 관리자 대시보드 집계 로직
 */
import type { Queryable } from "@/lib/db-types";
import type { DashboardSummary } from "@/types/admin";

interface DashboardSummaryRow {
  member_count: string;
  product_count: string;
  today_order_count: string;
  total_sales: string;
}

/**
 * 대시보드 요약 카드 집계
 * - 취소 주문은 실제 판매가 아니므로 오늘 주문 수와 매출 합계에서 모두 제외
 * - DB 서버 시간대와 상관없이 "오늘"은 한국 시간 자정부터 계산
 */
export async function getDashboardSummary(
  db: Queryable,
): Promise<DashboardSummary> {
  const result = await db.query<DashboardSummaryRow>(
    `SELECT
       (SELECT COUNT(*) FROM member) AS member_count,
       (SELECT COUNT(*) FROM product) AS product_count,
       COUNT(*) FILTER (
         WHERE ordered_at >= date_trunc('day', now() AT TIME ZONE 'Asia/Seoul')
                             AT TIME ZONE 'Asia/Seoul'
       ) AS today_order_count,
       COALESCE(SUM(total_amount), 0) AS total_sales
     FROM orders
     WHERE status <> 'CANCELLED'`,
  );
  const [row] = result.rows;

  // pg 는 COUNT 와 SUM 결과(BIGINT)를 문자열로 돌려줍니다.
  return {
    memberCount: Number(row.member_count),
    productCount: Number(row.product_count),
    todayOrderCount: Number(row.today_order_count),
    totalSales: Number(row.total_sales),
  };
}
