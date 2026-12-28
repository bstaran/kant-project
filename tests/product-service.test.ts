/**
 * 상품 조회 기능 테스트 (실제 Postgres 사용)
 *
 * 검색어, 브랜드, 카테고리(원본/묶은 이름 모두), 치수 필터, 정렬 5가지, 페이지 나누기, 상세 조회를 확인합니다.
 */
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { createOrder } from "@/lib/orders/order-service";
import { addPackageItem } from "@/lib/package/package-service";
import {
  getProduct,
  getSizeComparison,
  listProducts,
} from "@/lib/products/product-service";

import type { ProductQuery } from "@/lib/products/product-service";

import {
  createTestPool,
  hasTestDatabase,
  insertMember,
  resetDatabase,
} from "./helpers/test-db";

const pool = createTestPool();

const BASE_QUERY: ProductQuery = { sort: "latest", page: 1, limit: 12 };

async function insertCatalogProduct({
  id,
  name,
  brand,
  category,
  price,
  rating,
  size,
  tags = [],
  createdAt,
}: {
  id: string;
  name: string;
  brand: "다이소" | "이케아";
  category: string;
  price: number;
  rating: number | null;
  size: [number, number, number] | null;
  tags?: string[];
  createdAt: string;
}): Promise<void> {
  await pool.query(
    `INSERT INTO product (
       id, name, brand, product_code, category, price, rating,
       width_cm, depth_cm, height_cm, tags, stock, created_at
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 10, $12)`,
    [
      id,
      name,
      brand,
      id.split(":")[1],
      category,
      price,
      rating,
      size?.[0] ?? null,
      size?.[1] ?? null,
      size?.[2] ?? null,
      tags,
      createdAt,
    ],
  );
}

function ids(products: { id: string }[]): string[] {
  return products.map((product) => product.id);
}

describe.skipIf(!hasTestDatabase)("상품 조회 서비스", () => {
  beforeEach(async () => {
    await resetDatabase(pool);
    await insertCatalogProduct({
      id: "daiso:1",
      name: "클리어 수납 박스",
      brand: "다이소",
      category: "리빙박스/다용도정리함",
      price: 5000,
      rating: 4.7,
      size: [36, 26, 18],
      tags: ["투명", "자취필수"],
      createdAt: "2026-12-01",
    });
    await insertCatalogProduct({
      id: "ikea:2",
      name: "LED 탁상 스탠드",
      brand: "이케아",
      category: "조명",
      price: 12900,
      rating: 4.2,
      size: [15, 15, 40],
      createdAt: "2026-12-03",
    });
    await insertCatalogProduct({
      id: "daiso:3",
      name: "서랍 칸막이 50% 할인",
      brand: "다이소",
      category: "서랍 정리 칸막이",
      price: 2000,
      rating: null,
      size: null,
      createdAt: "2026-12-02",
    });
  });

  afterAll(async () => {
    await pool.end();
  });

  it("기본은 최신순으로 전체 상품과 개수를 돌려준다", async () => {
    const result = await listProducts(pool, BASE_QUERY);

    expect(result.totalCount).toBe(3);
    expect(ids(result.items)).toEqual(["ikea:2", "daiso:3", "daiso:1"]);
  });

  it("DB 값을 화면용 Product 로 바꾼다 (원본 카테고리 → 묶은 카테고리, NUMERIC → 숫자)", async () => {
    const product = await getProduct(pool, "daiso:1");

    expect(product).toMatchObject({
      id: "daiso:1",
      productCode: "1",
      category: "수납함",
      rating: 4.7,
      width: 36,
      depth: 26,
      height: 18,
      status: "ON_SALE",
      tags: ["투명", "자취필수"],
    });
    expect((await getProduct(pool, "daiso:3")).width).toBeNull();
  });

  it("현재 상품부터 같은 카테고리의 치수가 등록된 상품만 최대 5개로 비교한다", async () => {
    const current = await getProduct(pool, "daiso:1");
    for (const [index, size] of [null, 35.5, 36, 32, 20, 37].entries()) {
      await insertCatalogProduct({
        id: "daiso:10" + index,
        name: "수납함",
        category: "수납함",
        brand: "다이소",
        price: 3000,
        rating: null,
        size: size === null ? null : [size, 20, 10],
        createdAt: "2026-12-02",
      });
    }
    const items = await getSizeComparison(pool, current);
    expect(ids(items)).toEqual([
      "daiso:1",
      "daiso:102",
      "daiso:101",
      "daiso:105",
      "daiso:103",
    ]);
    expect(items[2].width).toBe(35.5);
    expect(await getSizeComparison(pool, { ...current, depth: null })).toEqual([]);
    expect(ids(await getSizeComparison(pool, await getProduct(pool, "ikea:2")))).toEqual([
      "ikea:2",
    ]);
  });

  it("없는 상품은 404", async () => {
    await expect(getProduct(pool, "none")).rejects.toMatchObject({ status: 404 });
  });

  it("검색어는 상품명, 태그, 브랜드에서 찾고 대소문자를 가리지 않는다", async () => {
    expect(ids((await listProducts(pool, { ...BASE_QUERY, q: "수납" })).items)).toEqual([
      "daiso:1",
    ]);
    expect(ids((await listProducts(pool, { ...BASE_QUERY, q: "자취필수" })).items)).toEqual(
      ["daiso:1"],
    );
    expect(ids((await listProducts(pool, { ...BASE_QUERY, q: "led" })).items)).toEqual([
      "ikea:2",
    ]);
    expect((await listProducts(pool, { ...BASE_QUERY, q: "이케아" })).totalCount).toBe(1);
  });

  it("검색어의 % 는 와일드카드가 아니라 글자로 찾는다", async () => {
    expect(ids((await listProducts(pool, { ...BASE_QUERY, q: "50%" })).items)).toEqual([
      "daiso:3",
    ]);
    expect((await listProducts(pool, { ...BASE_QUERY, q: "%" })).totalCount).toBe(1);
  });

  it("검색 결과가 없으면 빈 목록과 0개", async () => {
    const result = await listProducts(pool, { ...BASE_QUERY, q: "냉장고" });

    expect(result.items).toEqual([]);
    expect(result.totalCount).toBe(0);
  });

  it("브랜드와 카테고리로 거른다 (카테고리는 원본 이름도 포함)", async () => {
    expect(
      ids((await listProducts(pool, { ...BASE_QUERY, brand: "다이소" })).items),
    ).toEqual(["daiso:3", "daiso:1"]);
    expect(
      ids((await listProducts(pool, { ...BASE_QUERY, category: "주방 정리용품" })).items),
    ).toEqual(["daiso:3"]);
    expect(
      ids((await listProducts(pool, { ...BASE_QUERY, category: "조명" })).items),
    ).toEqual(["ikea:2"]);
  });

  it("치수 필터는 세 치수가 모두 들어가는 상품만 (치수 없는 상품 제외)", async () => {
    const fits = await listProducts(pool, { ...BASE_QUERY, w: 40, d: 30, h: 20 });
    expect(ids(fits.items)).toEqual(["daiso:1"]);

    const onlyHeight = await listProducts(pool, { ...BASE_QUERY, h: 50 });
    expect(ids(onlyHeight.items)).toEqual(["ikea:2", "daiso:1"]);
  });

  it("가격순, 평점순(평점 없는 상품은 맨 뒤)으로 정렬한다", async () => {
    expect(
      ids((await listProducts(pool, { ...BASE_QUERY, sort: "price-asc" })).items),
    ).toEqual(["daiso:3", "daiso:1", "ikea:2"]);
    expect(
      ids((await listProducts(pool, { ...BASE_QUERY, sort: "price-desc" })).items),
    ).toEqual(["ikea:2", "daiso:1", "daiso:3"]);
    expect(
      ids((await listProducts(pool, { ...BASE_QUERY, sort: "rating-desc" })).items),
    ).toEqual(["daiso:1", "ikea:2", "daiso:3"]);
  });

  it("인기순은 취소되지 않은 주문 수량이 많은 순이다", async () => {
    const memberId = await insertMember(pool);
    const shipping = {
      receiverName: "송현우",
      receiverPhone: "010-1234-5678",
      shippingAddress: "주소",
    };
    await addPackageItem(pool, memberId, { productId: "daiso:3", quantity: 5 });
    await createOrder(pool, memberId, { ...shipping, productIds: null });
    await addPackageItem(pool, memberId, { productId: "ikea:2", quantity: 2 });
    await createOrder(pool, memberId, { ...shipping, productIds: null });
    await addPackageItem(pool, memberId, { productId: "daiso:1", quantity: 9 });
    const cancelled = await createOrder(pool, memberId, { ...shipping, productIds: null });
    await pool.query("UPDATE orders SET status = 'CANCELLED' WHERE id = $1", [
      cancelled.id,
    ]);

    expect(
      ids((await listProducts(pool, { ...BASE_QUERY, sort: "popular" })).items),
    ).toEqual(["daiso:3", "ikea:2", "daiso:1"]);
  });

  it("페이지를 나누고, 범위 밖 페이지도 전체 개수는 알려 준다", async () => {
    const secondPage = await listProducts(pool, { ...BASE_QUERY, page: 2, limit: 2 });
    expect(ids(secondPage.items)).toEqual(["daiso:1"]);
    expect(secondPage.totalCount).toBe(3);

    const emptyPage = await listProducts(pool, { ...BASE_QUERY, page: 5, limit: 2 });
    expect(emptyPage.items).toEqual([]);
    expect(emptyPage.totalCount).toBe(3);
  });
});
