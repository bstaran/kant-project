/**
 * 관리자 대시보드 통계 집계 로직
 *
 * 대시보드 요약 카드와 같은 기준을 씁니다.
 * - 취소 주문은 모든 집계에서 제외
 * - DB 서버 시간대와 상관없이 한국 시간으로 날짜를 나눔
 */
import type { Queryable } from "@/lib/db-types";
import {
  PRODUCT_CATEGORIES,
  toProductCategory,
} from "@/lib/products/product-category";
import type { CategorySales, DailySales } from "@/types/admin";

// 오늘을 포함한 집계 일수
export const ANALYTICS_DAYS = 7;

interface DailySalesRow {
  date: string;
  order_count: string;
  sales_amount: string;
}

interface CategorySalesRow {
  category: string;
  sales_amount: string;
}

/**
 * 최근 7일의 일별 주문 수와 매출 (오래된 날짜부터)
 * 주문이 없는 날도 0으로 채워 항상 7개를 반환합니다.
 */
export async function getDailySales(db: Queryable): Promise<DailySales[]> {
  // NOTE: 취소 제외 조건을 WHERE 에 두면 주문이 없는 날짜까지 사라지므로 ON 에 둡니다.
  const result = await db.query<DailySalesRow>(
    `WITH days AS (
       SELECT (now() AT TIME ZONE 'Asia/Seoul')::date - days_ago AS day
         FROM generate_series(0, $1::int - 1) AS days_ago
     )
     SELECT to_char(days.day, 'YYYY-MM-DD') AS date,
            COUNT(o.id) AS order_count,
            COALESCE(SUM(o.total_amount), 0) AS sales_amount
       FROM days
       LEFT JOIN orders o
         ON (o.ordered_at AT TIME ZONE 'Asia/Seoul')::date = days.day
        AND o.status <> 'CANCELLED'
      GROUP BY days.day
      ORDER BY days.day`,
    [ANALYTICS_DAYS],
  );

  // pg 는 COUNT 와 SUM 결과(BIGINT)를 문자열로 돌려줍니다.
  return result.rows.map((row) => ({
    date: row.date,
    orderCount: Number(row.order_count),
    salesAmount: Number(row.sales_amount),
  }));
}

/**
 * 최근 7일의 카테고리별 판매 금액과 비율
 * 상품 가격이 나중에 바뀌어도 달라지지 않도록 주문 당시 단가로 계산합니다.
 */
export async function getCategorySales(
  db: Queryable,
): Promise<CategorySales[]> {
  const result = await db.query<CategorySalesRow>(
    `SELECT p.category,
            SUM(oi.price::bigint * oi.quantity) AS sales_amount
       FROM order_item oi
       JOIN orders o ON o.id = oi.order_id
       JOIN product p ON p.id = oi.product_id
      WHERE o.status <> 'CANCELLED'
        AND (o.ordered_at AT TIME ZONE 'Asia/Seoul')::date
            BETWEEN (now() AT TIME ZONE 'Asia/Seoul')::date - ($1::int - 1)
                AND (now() AT TIME ZONE 'Asia/Seoul')::date
      GROUP BY p.category`,
    [ANALYTICS_DAYS],
  );

  const amounts = new Map<CategorySales["category"], number>();
  let totalAmount = 0;

  for (const row of result.rows) {
    const category = toProductCategory(row.category) ?? "기타";
    const salesAmount = Number(row.sales_amount);
    amounts.set(category, (amounts.get(category) ?? 0) + salesAmount);
    totalAmount += salesAmount;
  }

  if (totalAmount === 0) {
    return [];
  }

  return [...PRODUCT_CATEGORIES, "기타" as const].flatMap((category) => {
    const salesAmount = amounts.get(category) ?? 0;

    if (salesAmount === 0) {
      return [];
    }

    const percentage = Math.round((salesAmount / totalAmount) * 1000) / 10;
    return [{ category, salesAmount, percentage }];
  });
}
