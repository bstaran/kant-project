/**
 * 주문 화면용 표시 형식 함수 (주문번호, 날짜)
 *
 * 가격 형식(formatPrice)은 기존 lib/format.ts 를 그대로 씁니다.
 */
/**
 * 주문번호는 와이어프레임처럼 5자리로 보여 줍니다. (예: 12 → "00012")
 */
export function formatOrderNumber(orderId: string): string {
  return orderId.padStart(5, "0");
}

/**
 * ISO 날짜를 한국 시간 기준 "2026-12-21" 형식으로 바꿉니다. (sv-SE 로케일이 YYYY-MM-DD 형식)
 */
export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("sv-SE", {
    timeZone: "Asia/Seoul",
  });
}
