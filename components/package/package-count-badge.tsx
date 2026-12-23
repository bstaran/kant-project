/**
 * 공통 헤더의 "장바구니 (3)" 개수 배지. 개수는 헤더(서버)가 DB 에서 읽어 넘깁니다.
 */
export default function PackageCountBadge({ itemCount }: { itemCount: number }) {
  if (itemCount === 0) {
    return null;
  }

  return (
    <span
      aria-label={`패키지에 담긴 상품 ${itemCount}개`}
      className="ml-1 inline-flex min-w-5 items-center justify-center rounded-full bg-gray-800 px-1.5 text-xs text-white"
    >
      {itemCount > 99 ? "99+" : itemCount}
    </span>
  );
}
