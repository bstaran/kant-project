import Link from "next/link";

import type { RecommendedPackageDetail } from "@/types/recommended-package";

interface RecommendedPackageCardProps {
  recommendedPackage: RecommendedPackageDetail;
}

export default function RecommendedPackageCard({
  recommendedPackage,
}: RecommendedPackageCardProps) {
  const {
    name,
    description,
    targetBudget,
    items,
    totalPrice,
    totalQuantity,
    budgetUsage,
    isAvailable,
  } = recommendedPackage;

  const isOverBudget = budgetUsage > 100;

  return (
    <article className="flex h-full flex-col rounded-lg border bg-white p-5">
      <div className="mb-4">
        <span className="rounded bg-gray-100 px-3 py-1 text-xs">
          목표 예산 {targetBudget.toLocaleString("ko-KR")}원
        </span>

        <h3 className="mt-3 text-xl font-bold">{name}</h3>

        <p className="mt-2 text-sm text-gray-500">{description}</p>
      </div>

      {/* 구성 상품 이미지 */}
      <div className="grid grid-cols-3 gap-2">
        {items.map(({ product, quantity }) => (
          <Link
            key={product.id}
            href={`/products/${encodeURIComponent(product.id)}`}
            className="group min-w-0"
          >
            <div className="flex aspect-square items-center justify-center overflow-hidden rounded bg-gray-100">
              {product.imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="text-xs text-gray-400">이미지 없음</span>
              )}
            </div>

            <p className="mt-2 line-clamp-2 text-xs group-hover:underline">
              {product.name}
            </p>

            <p className="mt-1 text-xs text-gray-500">{quantity}개</p>
          </Link>
        ))}
      </div>

      {/* 가격 및 예산 */}
      <div className="mt-auto pt-5">
        <div className="border-t pt-4">
          <p className="text-sm text-gray-500">
            상품 {items.length}종 · 총 {totalQuantity}개
          </p>

          <div className="mt-2 flex items-center justify-between">
            <span className="text-sm">패키지 총 금액</span>

            <strong className="text-2xl">
              {totalPrice.toLocaleString("ko-KR")}원
            </strong>
          </div>

          <div className="mt-4">
            <div className="mb-2 flex justify-between text-xs">
              <span>예산 사용률</span>

              <span
                className={
                  isOverBudget ? "font-bold text-red-600" : "text-gray-600"
                }
              >
                {budgetUsage.toFixed(1)}%
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="예산 사용률"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.min(100, budgetUsage)}
              aria-valuetext={`${budgetUsage.toFixed(1)}%`}
              className="h-2 overflow-hidden rounded-full bg-gray-200"
            >
              <div
                className={`h-full rounded-full ${
                  isOverBudget ? "bg-red-500" : "bg-neutral-700"
                }`}
                style={{
                  width: `${Math.min(100, budgetUsage)}%`,
                }}
              />
            </div>

            <p className="mt-2 text-right text-xs text-gray-500">
              {isOverBudget
                ? `예산 초과 ${(totalPrice - targetBudget).toLocaleString("ko-KR")}원`
                : `남은 예산 ${(targetBudget - totalPrice).toLocaleString("ko-KR")}원`}
            </p>
          </div>

          {!isAvailable && (
            <p className="mt-3 text-sm text-red-600">
              일부 구성 상품이 없거나 재고가 부족합니다. 표시된 금액은 조회된
              상품 기준입니다.
            </p>
          )}

          <button
            type="button"
            disabled
            className="mt-5 w-full cursor-not-allowed rounded-md bg-gray-200 py-3 text-sm font-medium text-gray-500"
          >
            {isAvailable ? "패키지 담기 · 연동 예정" : "현재 구매 불가"}
          </button>
        </div>
      </div>
    </article>
  );
}
