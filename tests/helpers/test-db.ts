/**
 * 테스트용 DB 도우미
 *
 * - TEST_DATABASE_URL 환경변수가 있을 때만 DB 테스트가 실행됩니다. (없으면 건너뜀)
 * - resetDatabase: 매 테스트 전에 schema.sql 로 테이블을 지우고 새로 만듭니다.
 * - insertMember / insertProduct: 테스트 데이터를 넣는 함수
 *
 * ⚠️ 테이블을 지우므로 TEST_DATABASE_URL 에 팀 공용 DB 주소를 넣으면 절대 안 됩니다.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { Pool } from "pg";

const SCHEMA_SQL = readFileSync(join(__dirname, "schema.sql"), "utf-8");

export const hasTestDatabase = Boolean(process.env.TEST_DATABASE_URL);

// NOTE: 테스트는 매번 테이블을 지우고 다시 만듭니다. 팀 DB 주소를 넣지 마세요.
export function createTestPool(): Pool {
  return new Pool({ connectionString: process.env.TEST_DATABASE_URL, max: 5 });
}

export async function resetDatabase(pool: Pool): Promise<void> {
  await pool.query(SCHEMA_SQL);
}

export async function insertMember(
  pool: Pool,
  {
    name = "자취생",
    role = "USER",
    targetBudget = null,
  }: { name?: string; role?: "USER" | "ADMIN"; targetBudget?: number | null } = {},
): Promise<string> {
  const result = await pool.query<{ id: string }>(
    `INSERT INTO member (email, password, name, role, target_budget)
     VALUES ($1, 'hashed', $2, $3, $4) RETURNING id`,
    [`${name}-${Math.random()}@example.com`, name, role, targetBudget],
  );
  return String(result.rows[0].id);
}

export async function insertProduct(
  pool: Pool,
  {
    id,
    name = id,
    brand = "다이소",
    category = "수납함",
    price,
    rating = null,
    stock = 30,
    saleStatus = "ON_SALE",
  }: {
    id: string;
    name?: string;
    brand?: "다이소" | "이케아";
    category?: string;
    price: number;
    rating?: number | null;
    stock?: number;
    saleStatus?: "ON_SALE" | "SOLD_OUT";
  },
): Promise<void> {
  await pool.query(
    `INSERT INTO product (id, name, brand, product_code, category, price, stock, sale_status,
                          rating)
     VALUES ($1, $2, $8, $6, $7, $3, $4, $5, $9)`,
    [id, name, price, stock, saleStatus, id, category, brand, rating],
  );
}

export async function insertOrder(
  pool: Pool,
  {
    memberId,
    productIds,
    status = "DELIVERED",
    orderedAt = "2026-12-01",
  }: {
    memberId: string;
    productIds: string[];
    status?: "PAID" | "SHIPPING" | "DELIVERED" | "CANCELLED";
    orderedAt?: string;
  },
): Promise<void> {
  const result = await pool.query<{ id: string }>(
    `INSERT INTO orders (
       member_id, total_amount, status, receiver_name, receiver_phone,
       shipping_address, ordered_at
     ) VALUES ($1, 1000, $2, '받는 분', '01012345678', '서울시', $3) RETURNING id`,
    [memberId, status, orderedAt],
  );

  for (const productId of productIds) {
    await pool.query(
      `INSERT INTO order_item (order_id, product_id, price, quantity)
       VALUES ($1, $2, 1000, 1)`,
      [result.rows[0].id, productId],
    );
  }
}

export async function getStock(pool: Pool, productId: string): Promise<number> {
  const result = await pool.query<{ stock: number }>(
    "SELECT stock FROM product WHERE id = $1",
    [productId],
  );
  return result.rows[0].stock;
}
