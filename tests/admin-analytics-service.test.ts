/**
 * 관리자 통계 집계 테스트 (실제 Postgres 사용)
 *
 * 7일과 30일 범위, 한국 시간 날짜 구분, 취소 제외, 카테고리 묶기, 인기 상품
 * 순위, 브랜드 평균과 패키지 예산 배분을 확인합니다.
 */
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import {
  getBrandComparisons,
  getCategoryBudgets,
  getCategorySales,
  getDailySales,
  getPopularProducts,
} from "@/lib/admin/admin-analytics-service";

import {
  createTestPool,
  hasTestDatabase,
  insertMember,
  insertProduct,
  resetDatabase,
} from "./helpers/test-db";

const pool = createTestPool();

describe.skipIf(!hasTestDatabase)("관리자 통계 집계 서비스", () => {
  let memberId: string;

  /**
   * 한국 시간 오늘 자정에서 offset 만큼 떨어진 시각의 주문을 넣습니다.
   */
  async function insertOrder({
    offset = "0 seconds",
    status = "PAID",
    productId = "box",
    price = 1000,
    quantity = 1,
  }: {
    offset?: string;
    status?: string;
    productId?: string;
    price?: number;
    quantity?: number;
  } = {}): Promise<void> {
    const result = await pool.query<{ id: string }>(
      `INSERT INTO orders (member_id, total_amount, status, receiver_name,
                           receiver_phone, shipping_address, ordered_at)
       VALUES ($1, $2, $3, '받는 사람', '01012345678', '주소',
               (date_trunc('day', now() AT TIME ZONE 'Asia/Seoul') + $4::interval)
                 AT TIME ZONE 'Asia/Seoul')
       RETURNING id`,
      [memberId, price * quantity, status, offset],
    );
    await pool.query(
      `INSERT INTO order_item (order_id, product_id, price, quantity)
       VALUES ($1, $2, $3, $4)`,
      [result.rows[0].id, productId, price, quantity],
    );
  }

  beforeEach(async () => {
    await resetDatabase(pool);
    memberId = await insertMember(pool);
    await insertProduct(pool, { id: "box", price: 1000 });
  });

  afterAll(async () => {
    await pool.end();
  });

  it("주문이 없으면 0으로 채운 7일과 빈 카테고리 목록을 반환한다", async () => {
    const dailySales = await getDailySales(pool, 7);
    const today = await pool.query<{ today: string }>(
      "SELECT to_char(now() AT TIME ZONE 'Asia/Seoul', 'YYYY-MM-DD') AS today",
    );

    expect(dailySales).toHaveLength(7);
    expect(dailySales[6].date).toBe(today.rows[0].today);
    expect(
      dailySales.every((day) => day.orderCount === 0 && day.salesAmount === 0),
    ).toBe(true);
    expect(await getCategorySales(pool, 7)).toEqual([]);
  });

  it("한국 시간 자정을 기준으로 날짜를 나눈다", async () => {
    await insertOrder({ offset: "0 seconds", price: 1000 });
    await insertOrder({ offset: "-1 second", price: 2000 });

    const dailySales = await getDailySales(pool, 7);

    expect(dailySales[6]).toMatchObject({ orderCount: 1, salesAmount: 1000 });
    expect(dailySales[5]).toMatchObject({ orderCount: 1, salesAmount: 2000 });
  });

  it("취소 주문과 7일보다 오래된 주문을 제외한다", async () => {
    await insertOrder({ status: "CANCELLED", price: 9000 });
    await insertOrder({ offset: "-6 days -1 second", price: 8000 });
    await insertOrder({ offset: "-6 days", price: 3000 });

    const dailySales = await getDailySales(pool, 7);

    expect(dailySales.map((day) => day.salesAmount)).toEqual([
      3000, 0, 0, 0, 0, 0, 0,
    ]);
    expect(await getCategorySales(pool, 7)).toEqual([
      { category: "수납함", salesAmount: 3000, percentage: 100 },
    ]);
  });

  it("30일을 고르면 오늘을 포함한 30일을 집계한다", async () => {
    await insertOrder({ offset: "-29 days -1 second", price: 8000 });
    await insertOrder({ offset: "-29 days", price: 3000 });
    await insertOrder({ price: 1000 });

    const dailySales = await getDailySales(pool, 30);

    expect(dailySales).toHaveLength(30);
    expect(dailySales[0].salesAmount).toBe(3000);
    expect(dailySales[29].salesAmount).toBe(1000);
    expect(await getCategorySales(pool, 30)).toEqual([
      { category: "수납함", salesAmount: 4000, percentage: 100 },
    ]);
    expect(await getCategorySales(pool, 7)).toEqual([
      { category: "수납함", salesAmount: 1000, percentage: 100 },
    ]);
    expect(await getPopularProducts(pool, 30)).toMatchObject([
      { id: "box", soldQuantity: 2 },
    ]);
  });

  it("원본 카테고리를 묶고 모르는 값은 기타로 합친다", async () => {
    await insertProduct(pool, { id: "raw", category: "의류수납함", price: 1 });
    await insertProduct(pool, { id: "lamp", category: "LED조명", price: 1 });
    await insertProduct(pool, { id: "etc", category: "없는분류", price: 1 });
    await insertOrder({ price: 1000, quantity: 2 });
    await insertOrder({ productId: "raw", price: 3000 });
    await insertOrder({ productId: "lamp", price: 4000 });
    await insertOrder({ productId: "etc", price: 1000 });

    const categorySales = await getCategorySales(pool, 7);

    expect(categorySales).toEqual([
      { category: "수납함", salesAmount: 5000, percentage: 50 },
      { category: "조명", salesAmount: 4000, percentage: 40 },
      { category: "기타", salesAmount: 1000, percentage: 10 },
    ]);

    const dailySales = await getDailySales(pool, 7);
    const sum = (amounts: number[]) => amounts.reduce((a, b) => a + b, 0);
    expect(sum(categorySales.map((item) => item.salesAmount))).toBe(
      sum(dailySales.map((day) => day.salesAmount)),
    );
  });

  it("상품 가격이 바뀌어도 주문 당시 단가로 계산한다", async () => {
    await insertOrder({ price: 1000, quantity: 3 });
    await pool.query("UPDATE product SET price = 99999 WHERE id = 'box'");

    expect(await getCategorySales(pool, 7)).toEqual([
      { category: "수납함", salesAmount: 3000, percentage: 100 },
    ]);
  });

  it("인기 상품을 판매 수량이 많은 순으로 5개까지 반환한다", async () => {
    expect(await getPopularProducts(pool, 7)).toEqual([]);

    for (const [index, id] of ["a", "b", "c", "d", "e"].entries()) {
      await insertProduct(pool, { id, price: 1000 });
      await insertOrder({ productId: id, quantity: index + 2 });
    }
    // 금액은 가장 크지만 수량이 가장 적어 순위에서 빠져야 합니다.
    await insertOrder({ productId: "box", price: 99999, quantity: 1 });
    // 여러 주문에 나뉜 수량은 합쳐야 합니다.
    await insertOrder({ productId: "a", quantity: 10 });

    const popularProducts = await getPopularProducts(pool, 7);

    expect(
      popularProducts.map(({ id, soldQuantity }) => [id, soldQuantity]),
    ).toEqual([["a", 12], ["e", 6], ["d", 5], ["c", 4], ["b", 3]]);
    expect(popularProducts[0]).toEqual({
      id: "a",
      name: "a",
      brand: "다이소",
      soldQuantity: 12,
    });
  });

  it("인기 상품에서 취소 주문과 7일보다 오래된 주문을 제외한다", async () => {
    await insertOrder({ status: "CANCELLED", quantity: 9 });
    await insertOrder({ offset: "-6 days -1 second", quantity: 8 });
    await insertOrder({ offset: "-6 days", quantity: 3 });

    expect(await getPopularProducts(pool, 7)).toMatchObject([
      { id: "box", soldQuantity: 3 },
    ]);
  });

  it("브랜드별 평균 가격과 평점을 계산하고 없는 평점은 제외한다", async () => {
    await insertProduct(pool, { id: "d1", price: 2000, rating: 4.5 });
    await insertProduct(pool, { id: "d2", price: 2001, rating: 4.8 });
    await insertProduct(pool, { id: "i1", brand: "이케아", price: 9900 });

    // "box"(1000원)와 "i1"은 평점이 없습니다.
    expect(await getBrandComparisons(pool)).toEqual([
      { brand: "다이소", averagePrice: 1667, averageRating: 4.65 },
      { brand: "이케아", averagePrice: 9900, averageRating: null },
    ]);
  });

  it("상품이 없는 브랜드는 0이 아니라 null 로 반환한다", async () => {
    await pool.query("DELETE FROM product");

    expect(await getBrandComparisons(pool)).toEqual([
      { brand: "다이소", averagePrice: null, averageRating: null },
      { brand: "이케아", averagePrice: null, averageRating: null },
    ]);
  });

  it("활성 회원의 패키지 금액을 카테고리별로 배분한다", async () => {
    expect(await getCategoryBudgets(pool)).toEqual([]);

    const otherMemberId = await insertMember(pool);
    const withdrawnMemberId = await insertMember(pool);
    await pool.query("UPDATE member SET status = 'WITHDRAWN' WHERE id = $1", [
      withdrawnMemberId,
    ]);
    await insertProduct(pool, { id: "lamp", category: "LED조명", price: 6000 });
    await pool.query(
      `INSERT INTO package (member_id, product_id, quantity)
       VALUES ($1, 'box', 3), ($2, 'box', 1), ($2, 'lamp', 1), ($3, 'lamp', 9)`,
      [memberId, otherMemberId, withdrawnMemberId],
    );

    expect(await getCategoryBudgets(pool)).toEqual([
      { category: "수납함", budgetAmount: 4000, percentage: 40 },
      { category: "조명", budgetAmount: 6000, percentage: 60 },
    ]);
  });
});
