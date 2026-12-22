/**
 * DB 관련 공통 타입과 트랜잭션 도우미
 *
 * 서비스 함수는 lib/db.ts 의 pool 을 직접 import 하지 않고, 인자로 받습니다.
 * 이렇게 하면 테스트에서는 테스트용 DB pool 을 넣어서 같은 코드를 그대로 검증할 수 있습니다.
 */
import type { Pool, PoolClient } from "pg";

/**
 * Queryable: query 만 할 수 있으면 되는 곳 (조회, 단일 UPDATE)
 * DbPool: 트랜잭션이 필요해서 connect 까지 해야 하는 곳 (주문 생성, 상태 변경)
 */
export type Queryable = Pick<Pool, "query">;
export type DbPool = Pick<Pool, "query" | "connect">;

/**
 * 여러 SQL 을 "전부 성공 아니면 전부 취소"로 묶어 실행합니다.
 * 1) pool 에서 연결 하나를 빌림 → 2) BEGIN → 3) work 실행 → 4) 성공하면 COMMIT, 오류면 ROLLBACK → 5) 연결 반납
 * 같은 연결(client)로 실행해야 같은 트랜잭션이 되므로 work 에 client 를 넘겨 줍니다.
 */
export async function withTransaction<Result>(
  pool: DbPool,
  work: (client: PoolClient) => Promise<Result>,
): Promise<Result> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
