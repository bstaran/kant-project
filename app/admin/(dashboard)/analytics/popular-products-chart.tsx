/**
 * 인기 상품 가로 막대 차트
 *
 * 상품명이 길어 축 라벨로 넣으면 좁은 화면에서 잘리므로,
 * 이름과 수량을 막대 위에 글자로 두고 막대만 CSS로 그립니다.
 */
import type { PopularProduct } from "@/types/admin";

export default function PopularProductsChart({
  popularProducts,
}: {
  popularProducts: PopularProduct[];
}) {
  const maxQuantity = Math.max(
    ...popularProducts.map(({ soldQuantity }) => soldQuantity),
  );

  return (
    <ol className="grid gap-4">
      {popularProducts.map(({ id, name, brand, soldQuantity }, index) => (
        <li key={id} className="text-sm">
          <div className="flex items-start gap-3">
            <span className="w-4 shrink-0 font-bold">{index + 1}</span>
            <span className="min-w-0 flex-1 break-words">
              {name} <span className="text-gray-500">{brand}</span>
            </span>
            <span className="shrink-0 font-bold">
              {soldQuantity.toLocaleString("ko-KR")}개
            </span>
          </div>
          {/* 같은 값이 위에 글자로 있으므로 막대는 스크린 리더에서 숨깁니다. */}
          <div aria-hidden="true" className="mt-2 ml-7">
            <div
              className="h-4 rounded-r bg-[#257de0]"
              style={{ width: `${(soldQuantity / maxQuantity) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}
