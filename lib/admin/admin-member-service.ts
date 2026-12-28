import type { Pool } from "pg";
import type { OrderStatus } from "@/types/order";

export type AdminMemberRow = {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  address: string | null;
  role: string;
  status: string;
};

export type AdminMemberFilter = {
  q?: string;
  status?: string;
};

export type AdminMemberOrderRow = {
  id: string;
  total_amount: number;
  status: OrderStatus;
  ordered_at: Date;
};

// 회원 목록 조회 (검색어 + 상태 필터)
export async function getAdminMembers(
  pool: Pool,
  filter: AdminMemberFilter = {},
): Promise<AdminMemberRow[]> {
  const conditions: string[] = [];
  const params: string[] = [];

  const keyword = filter.q?.trim();
  if (keyword) {
    params.push(`%${keyword}%`);
    conditions.push(`(name ILIKE $${params.length} OR email ILIKE $${params.length})`);
  }

  const status = filter.status?.trim();
  if (status === "ACTIVE" || status === "WITHDRAWN") {
    params.push(status);
    conditions.push(`status = $${params.length}`);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await pool.query<AdminMemberRow>(
    `SELECT id, email, name, phone, address, role, status
       FROM member
       ${whereClause}
      ORDER BY id DESC`,
    params,
  );

  return result.rows;
}

// 회원 단건 상세 조회
export async function getAdminMemberById(
  pool: Pool,
  id: string,
): Promise<AdminMemberRow | null> {
  const result = await pool.query<AdminMemberRow>(
    `SELECT id, email, name, phone, address, role, status
       FROM member
      WHERE id = $1`,
    [id],
  );

  return result.rows[0] ?? null;
}

// 특정 회원의 주문 내역 조회 (최신순)
export async function getAdminOrdersByMemberId(
  pool: Pool,
  memberId: string,
): Promise<AdminMemberOrderRow[]> {
  const result = await pool.query<AdminMemberOrderRow>(
    `SELECT id, total_amount, status, ordered_at
       FROM orders
      WHERE member_id = $1
      ORDER BY ordered_at DESC, id DESC`,
    [memberId],
  );

  return result.rows;
}