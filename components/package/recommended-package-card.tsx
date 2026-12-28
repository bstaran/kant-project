"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, ChevronRight, X } from "lucide-react";

import ProductPhoto from "@/components/products/product-photo";
import { formatPrice } from "@/lib/format";
import type {
  RecommendedPackage,
  RecommendedPackageDetail,
} from "@/types/recommended-package";

interface Props {
  summary: RecommendedPackage;
  detail?: RecommendedPackageDetail;
}

export default function RecommendedPackageCard({ summary, detail }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { name, targetBudget, description, id } = summary;
  const budget = `${targetBudget / 10000}만원`;

  return (
    <article className={`kit kit-${id}`}>
      <button
        className="kit-cover"
        onClick={() => dialog.current?.showModal()}
        aria-haspopup="dialog"
      >
        <span className="kit-art" aria-hidden="true" />
        <span className="kit-budget">예산 {budget}</span>
        <strong>{name}</strong>
        {detail?.isAvailable && (
          <span className="kit-price">
            {detail.items.length}종에 {formatPrice(detail.totalPrice)}
          </span>
        )}
        <span className="kit-open">
          구성 보기 <ArrowRight size={16} />
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-label={name}
        className="kit-dialog"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="kit-intro">
          <span className="kit-art" aria-hidden="true" />
          <h3>{name}</h3>
          <p>{description}</p>
          <button onClick={() => dialog.current?.close()} aria-label="닫기">
            <X />
          </button>
        </div>
        <div className="kit-content">
          {detail ? (
            <>
              <p className="font-bold">
                구성 상품 {detail.items.length}종 / 총 {detail.totalQuantity}개
              </p>
              {detail.items.map(({ product, quantity }) => (
                <Link
                  key={product.id}
                  className="kit-row"
                  href={`/products/${encodeURIComponent(product.id)}`}
                  onClick={() => dialog.current?.close()}
                >
                  <ProductPhoto src={product.imageUrl} name={product.name} />
                  <span>
                    {product.name}
                    <small className="block text-gray-600">{quantity}개</small>
                  </span>
                  <strong>{formatPrice(product.price * quantity)}</strong>
                  <ChevronRight size={18} />
                </Link>
              ))}
              <p className="mt-5 flex items-center justify-between">
                예산 {budget}
                <strong className="text-xl">{formatPrice(detail.totalPrice)}</strong>
              </p>
              <progress
                className="w-full"
                max="100"
                value={detail.budgetUsage}
                aria-label="예산 사용률"
              />
              <p className={detail.budgetUsage > 100 ? "text-red-600" : "text-gray-600"}>
                {detail.budgetUsage.toFixed(1)}% 사용 /{" "}
                {formatPrice(Math.abs(targetBudget - detail.totalPrice))}
                {detail.budgetUsage > 100 ? " 초과" : " 남음"}
              </p>
              <p className="mt-4 text-sm text-gray-600">
                {detail.isAvailable
                  ? "상품을 선택하면 상세 화면에서 장바구니에 담을 수 있어요."
                  : "일부 상품이 없거나 재고가 부족해요. 금액은 조회된 상품 기준이에요."}
              </p>
            </>
          ) : (
            <p>상품 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
          )}
        </div>
      </dialog>
    </article>
  );
}
