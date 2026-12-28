/**
 * 주문 및 모의 결제 비즈니스 로직
 *
 * 결제하기를 누르면 createOrder 가 하나의 트랜잭션 안에서 아래를 모두 처리합니다.
 *   1) 선택한 패키지 상품(productIds 가 없으면 패키지 전체)과 재고를 읽으면서 행을 잠금(FOR UPDATE)
 *   2) 재고가 부족하거나 품절이면 409 로 실패 → 아무것도 바뀌지 않음
 *   3) 재고 차감
 *   4) orders 1건 + order_item 여러 건 생성 (패키지 1개 = 주문 1건)
 *   5) 주문한 상품을 패키지에서 삭제
 * 중간에 하나라도 실패하면 ROLLBACK 되어 전부 원래대로 돌아갑니다.
 */
import { ServiceError } from "@/lib/service-error";
import { withTransaction } from "@/lib/db-types";
import { isProductSoldOut } from "@/lib/package/package-item-availability";
import {
  createOrderNotFoundError,
  findOrderWithItems,
  toOrderDetail,
} from "@/lib/orders/order-queries";

import type { DbPool, Queryable } from "@/lib/db-types";
import type { CreateOrderInput } from "@/lib/validation/order-input";
import type { MemberId } from "@/types/member";
import type { OrderDetail, OrderId } from "@/types/order";
import type { ProductId, ProductStatus } from "@/types/product";

/**
 * 주문할 상품 한 줄: 패키지 수량 + 상품의 현재 가격/재고/판매 상태
 */
interface OrderLineRow {
  product_id: string;
  name: string;
  price: number;
  stock: number;
  sale_status: ProductStatus;
  quantity: number;
}

/**
 * 재고 부족 상품 정보 (409 응답의 details 로 화면에 전달)
 */
export interface StockShortage {
  productId: ProductId;
  name: string;
  requested: number;
  available: number;
}

function isLineSoldOut(line: OrderLineRow): boolean {
  return isProductSoldOut({ stock: line.stock, status: line.sale_status });
}

/**
 * 재고가 주문 수량보다 적거나 판매 중이 아닌 상품을 골라냅니다. (빈 배열이면 모두 주문 가능)
 */
function findStockShortages(lines: OrderLineRow[]): StockShortage[] {
  return lines
    .filter((line) => isLineSoldOut(line) || line.stock < line.quantity)
    .map((line) => ({
      productId: line.product_id,
      name: line.name,
      requested: line.quantity,
      available: isLineSoldOut(line) ? 0 : line.stock,
    }));
}

/**
 * 재고 부족 안내 문장. 응답에는 message 만 나가므로 어떤 상품이 몇 개 남았는지 문장에 넣습니다.
 * 예) "품절되었거나 재고가 부족해 주문하지 못했어요. 수납 박스 (남은 재고 2개), 스탠드 (품절)"
 */
function createStockShortageMessage(shortages: StockShortage[]): string {
  const lines = shortages.map(
    ({ name, available }) =>
      `${name} (${available > 0 ? `남은 재고 ${available}개` : "품절"})`,
  );
  return `품절되었거나 재고가 부족해 주문하지 못했어요. ${lines.join(", ")}`;
}

/**
 * 모의 결제 = 주문 생성. 자세한 순서는 파일 맨 위 설명 참고.
 * 성공하면 방금 만든 주문(구성 상품 포함)을 돌려줍니다.
 */
export async function createOrder(
  pool: DbPool,
  memberId: MemberId,
  input: CreateOrderInput,
): Promise<OrderDetail> {
  const orderId = await withTransaction(pool, async (client) => {
    // NOTE: 상품 행을 id 순서로 잠가 동시 주문 시 재고가 음수가 되거나 교착되지 않게 합니다.
    // 같은 패키지로 두 번 결제하면 두 번째 요청은 패키지 행이 사라져 실패합니다.
    const lineResult = await client.query<OrderLineRow>(
      `SELECT pk.product_id, p.name, p.price, p.stock, p.sale_status, pk.quantity
         FROM package pk
         JOIN product p ON p.id = pk.product_id
        WHERE pk.member_id = $1
          AND ($2::text[] IS NULL OR pk.product_id = ANY($2::text[]))
        ORDER BY p.id
          FOR UPDATE`,
      [memberId, input.productIds],
    );
    const lines = lineResult.rows;

    if (lines.length === 0) {
      throw new ServiceError({
        status: 409,
        code: "PACKAGE_EMPTY",
        message: "주문할 상품이 패키지에 없어요.",
      });
    }

    // 고른 상품 중 일부가 그사이 패키지에서 빠졌다면(다른 탭에서 삭제, 이미 결제 등) 주문하지 않습니다.
    if (input.productIds !== null && lines.length !== input.productIds.length) {
      throw new ServiceError({
        status: 409,
        code: "PACKAGE_CHANGED",
        message: "패키지 구성이 바뀌었어요. 패키지를 다시 확인해 주세요.",
      });
    }

    const shortages = findStockShortages(lines);

    if (shortages.length > 0) {
      throw new ServiceError({
        status: 409,
        code: "OUT_OF_STOCK",
        message: createStockShortageMessage(shortages),
        details: shortages,
      });
    }

    for (const line of lines) {
      await client.query("UPDATE product SET stock = stock - $2 WHERE id = $1", [
        line.product_id,
        line.quantity,
      ]);
    }

    const totalAmount = lines.reduce(
      (sum, line) => sum + line.price * line.quantity,
      0,
    );
    const orderResult = await client.query<{ id: string }>(
      `INSERT INTO orders (
         member_id, target_budget, total_amount, status,
         receiver_name, receiver_phone, shipping_address
       )
       SELECT id, target_budget, $2, 'PAID', $3, $4, $5
         FROM member
        WHERE id = $1
       RETURNING id`,
      [
        memberId,
        totalAmount,
        input.receiverName,
        input.receiverPhone,
        input.shippingAddress,
      ],
    );
    const createdId = String(orderResult.rows[0].id);

    await client.query(
      `INSERT INTO order_item (order_id, product_id, price, quantity)
       SELECT $1, product_id, price, quantity
         FROM UNNEST($2::text[], $3::int[], $4::int[])
           AS line(product_id, price, quantity)`,
      [
        createdId,
        lines.map((line) => line.product_id),
        lines.map((line) => line.price),
        lines.map((line) => line.quantity),
      ],
    );

    await client.query(
      "DELETE FROM package WHERE member_id = $1 AND product_id = ANY($2::text[])",
      [memberId, lines.map((line) => line.product_id)],
    );

    return createdId;
  });

  return getMemberOrder(pool, memberId, orderId);
}

/**
 * 회원 본인 주문 조회 (주문 완료 화면)
 * 다른 회원의 주문은 존재 여부도 드러내지 않도록 404로 응답합니다.
 */
export async function getMemberOrder(
  db: Queryable,
  memberId: MemberId,
  orderId: OrderId,
): Promise<OrderDetail> {
  const order = await findOrderWithItems(db, orderId);

  if (!order || order.member.id !== memberId) {
    throw createOrderNotFoundError();
  }

  return toOrderDetail(order);
}
