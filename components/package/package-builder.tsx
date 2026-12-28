"use client";

/**
 * 장바구니(자취 패키지) 화면의 본체 (와이어프레임 5페이지)
 *
 * 패키지 내용은 /package 페이지(서버)가 DB 에서 읽어 summary 로 넘겨 줍니다.
 * 예산 저장, 수량 변경, 삭제, 비우기는 Server Action 으로 처리하며
 * 처리 후 서버가 화면을 다시 그려 합계와 예산 게이지가 갱신됩니다.
 *
 * 품절이거나 남은 재고보다 많이 담긴 상품은 이유를 표시하고 주문 대상에서 뺍니다.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  clearPackageAction,
  removePackageItemAction,
  updateQuantityAction,
  updateTargetBudgetAction,
} from "@/app/actions/package-actions";
import ProductPhoto from "@/components/products/product-photo";
import { useToast } from "@/components/common/toast-provider";
import Button from "@/components/ui/button";
import QuantityStepper from "@/components/ui/quantity-stepper";
import { formatPrice } from "@/lib/format";
import { getLineTotal } from "@/lib/package/get-line-total";
import {
  getMaxQuantity,
  getUnavailableReason,
  isProductSoldOut,
} from "@/lib/package/package-item-availability";

import type { ActionResult } from "@/types/action";
import type { ShoppingPackage } from "@/types/package";

import BudgetGauge from "./budget-gauge";

export default function PackageBuilder({ summary }: { summary: ShoppingPackage }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [budgetInput, setBudgetInput] = useState(summary.targetBudget?.toString() ?? "");
  // 체크 해제한 상품만 기억해 새로 담은 상품은 기본으로 선택되게 합니다.
  const [uncheckedIds, setUncheckedIds] = useState<Set<string>>(new Set());
  const [isBusy, setIsBusy] = useState(false);

  /**
   * 변경 공통 처리: 버튼 잠금 → 실행 → 결과를 토스트로 표시
   */
  async function runChange(
    change: () => Promise<ActionResult<unknown>>,
    successMessage?: string,
  ) {
    setIsBusy(true);

    try {
      const result = await change();
      if (!result.ok) {
        showToast({ message: result.message, variant: "error" });
        // 화면을 연 뒤 품절되거나 재고가 줄었을 수 있어 최신 상태를 다시 읽습니다.
        router.refresh();
      } else if (successMessage) {
        showToast({ message: successMessage });
      }
    } catch {
      showToast({ message: "요청을 처리하지 못했어요.", variant: "error" });
    } finally {
      setIsBusy(false);
    }
  }

  /**
   * 예산 저장: "50,000" 처럼 쉼표를 넣어도 되게 쉼표를 지우고 숫자로 바꿉니다. 빈칸이면 예산 지우기(null).
   */
  function handleBudgetSave() {
    const trimmed = budgetInput.replaceAll(",", "").trim();
    const targetBudget = trimmed === "" ? null : Number(trimmed);

    runChange(async () => {
      const result = await updateTargetBudgetAction(targetBudget);
      if (result.ok) {
        setBudgetInput(result.data?.toString() ?? "");
      }
      return result;
    }, "목표 예산을 저장했습니다");
  }

  function handleQuantityChange(productId: string, quantity: number) {
    runChange(() => updateQuantityAction(productId, quantity));
  }

  function handleItemRemove(productId: string) {
    runChange(() => removePackageItemAction(productId), "상품을 삭제했습니다");
  }

  /**
   * 전체 비우기: 실수 방지를 위해 확인창을 먼저 띄웁니다.
   */
  function handleClearClick() {
    if (!window.confirm("패키지를 모두 비울까요?")) {
      return;
    }

    runChange(clearPackageAction, "패키지를 모두 비웠습니다");
  }

  /**
   * 체크박스 하나 켜기/끄기. 끈 상품 id 만 uncheckedIds 에 모아 둡니다.
   */
  function handleCheckToggle(productId: string) {
    setUncheckedIds((previous) => {
      const next = new Set(previous);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });
  }

  /**
   * 헤더의 전체 선택 체크박스
   */
  function handleCheckAllToggle(isChecked: boolean) {
    setUncheckedIds(
      isChecked ? new Set() : new Set(orderableItems.map((item) => item.product.id)),
    );
  }

  const orderableItems = summary.items.filter(
    (item) => getUnavailableReason(item) === null,
  );
  const selectedItems = orderableItems.filter((item) => !uncheckedIds.has(item.product.id));
  const selectedAmount = selectedItems.reduce((sum, item) => sum + getLineTotal(item), 0);
  const isAllChecked =
    orderableItems.length > 0 && selectedItems.length === orderableItems.length;

  /**
   * 주문하기: 체크된 상품 id 들을 쉼표로 이어 주문서 주소에 실어 보냅니다.
   */
  function handleOrderClick() {
    const productIds = selectedItems.map((item) => item.product.id);
    router.push(`/checkout?items=${encodeURIComponent(productIds.join(","))}`);
  }

  return (
    <div>
      <section className="budget-panel">
        <div>
          <label htmlFor="target-budget" className="text-sm">
            목표 예산 (원)
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="target-budget"
              inputMode="numeric"
              value={budgetInput}
              onChange={(event) => setBudgetInput(event.target.value)}
              placeholder="50,000"
              className="control w-40 text-base"
            />
            <Button
              size="sm"
              variant="secondary"
              disabled={isBusy}
              onClick={handleBudgetSave}
            >
              예산 저장
            </Button>
          </div>
        </div>
        <BudgetGauge
          totalAmount={summary.totalAmount}
          targetBudget={summary.targetBudget}
        />
      </section>

      {summary.items.length === 0 ? (
        <div className="mt-6 empty-view">
          <span className="puppy basket" aria-hidden="true" />
          <p>장바구니가 비어 있어요.</p>
          <Link href="/products" className="action mt-4">
            상품 둘러보기
          </Link>
        </div>
      ) : (
        <table className="cart-table mt-6 w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="w-10 p-3">
                <input
                  type="checkbox"
                  aria-label="전체 선택"
                  checked={isAllChecked}
                  disabled={orderableItems.length === 0}
                  onChange={(event) => handleCheckAllToggle(event.target.checked)}
                />
              </th>
              <th className="p-3">상품</th>
              <th className="p-3">가격</th>
              <th className="p-3">수량</th>
              <th className="p-3">금액</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {summary.items.map((item) => {
              const unavailableReason = getUnavailableReason(item);
              const maxQuantity = getMaxQuantity(item.product.stock);
              return (
                <tr key={item.product.id} className="border-t border-gray-200">
                  <td className="p-3">
                    <input
                      type="checkbox"
                      aria-label={`${item.product.name} 선택`}
                      disabled={!!unavailableReason}
                      checked={!unavailableReason && !uncheckedIds.has(item.product.id)}
                      onChange={() => handleCheckToggle(item.product.id)}
                    />
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <ProductPhoto src={item.product.imageUrl} name={item.product.name} />
                      <div>
                        <Link
                          className="font-semibold hover:underline"
                          href={"/products/" + encodeURIComponent(item.product.id)}
                        >
                          {item.product.name}
                        </Link>
                        {unavailableReason && (
                          <p className="text-xs text-red-600">{unavailableReason}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <span className="sr-only">단가 </span>
                    {formatPrice(item.product.price)}
                  </td>
                  <td className="p-3">
                    <QuantityStepper
                      compact
                      quantity={item.quantity}
                      name={item.product.name}
                      disabled={isBusy || isProductSoldOut(item.product)}
                      max={maxQuantity}
                      onChange={(next) =>
                        handleQuantityChange(item.product.id, Math.min(next, maxQuantity))
                      }
                    />
                  </td>
                  <td className="p-3">{formatPrice(getLineTotal(item))}</td>
                  <td className="p-3 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleItemRemove(item.product.id)}
                      aria-label={`${item.product.name} 삭제`}
                      disabled={isBusy}
                    >
                      삭제
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t border-gray-300 font-semibold">
              <td className="p-3" />
              <td className="p-3" colSpan={3}>
                합계
              </td>
              <td className="p-3" colSpan={2}>
                {formatPrice(summary.totalAmount)}
              </td>
            </tr>
          </tfoot>
        </table>
      )}

      <div className="cart-actions mt-6 flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={handleClearClick}
          disabled={isBusy || summary.items.length === 0}
        >
          전체 비우기
        </Button>

        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">
            선택 {selectedItems.length}개 / {formatPrice(selectedAmount)}
          </span>
          <Button
            onClick={handleOrderClick}
            disabled={isBusy || selectedItems.length === 0}
          >
            주문하기
          </Button>
        </div>
      </div>
    </div>
  );
}
