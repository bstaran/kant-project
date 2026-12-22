"use client";

/**
 * 장바구니(자취 패키지) 화면의 본체 (와이어프레임 5페이지)
 *
 * 할 수 있는 일
 * - 목표 예산 입력 후 저장           → PATCH  /api/package
 * - 수량 -, + 버튼                   → PATCH  /api/package/[상품id]
 * - 개별 삭제                        → DELETE /api/package/[상품id]
 * - 전체 비우기                      → DELETE /api/package
 * - 체크박스로 주문할 상품 고르기 → 주문하기 → /checkout?items=선택한상품id들
 *
 * 변경 요청이 끝날 때마다 목록을 다시 불러오므로 합계와 예산 게이지가 바로 갱신됩니다.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { getErrorMessage, requestJson } from "@/lib/api-client";
import { formatPrice } from "@/lib/format";
import { getLineTotal } from "@/lib/package/get-line-total";
import { MAX_ITEM_QUANTITY } from "@/lib/validation/package-input";

import type { ShoppingPackage } from "@/types/package";

import BudgetGauge from "./budget-gauge";
import { notifyPackageChanged } from "./package-events";

export default function PackageBuilder() {
  const router = useRouter();
  const [summary, setSummary] = useState<ShoppingPackage | null>(null);
  const [budgetInput, setBudgetInput] = useState("");
  // 체크 해제한 상품만 기억해 새로 담은 상품은 기본으로 선택되게 합니다.
  const [uncheckedIds, setUncheckedIds] = useState<Set<string>>(new Set());
  const [errorMessage, setErrorMessage] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  /**
   * 서버에서 받은 최신 패키지로 화면 상태를 바꿉니다. (예산 입력칸도 저장된 값으로 맞춤)
   */
  function applySummary(nextSummary: ShoppingPackage) {
    setSummary(nextSummary);
    setBudgetInput(nextSummary.targetBudget?.toString() ?? "");
  }

  useEffect(() => {
    async function loadInitialPackage() {
      try {
        const nextSummary = await requestJson<ShoppingPackage>("/api/package");
        setSummary(nextSummary);
        setBudgetInput(nextSummary.targetBudget?.toString() ?? "");
      } catch (error) {
        setErrorMessage(getErrorMessage(error));
      }
    }

    loadInitialPackage();
  }, []);

  /**
   * 변경 요청 공통 처리: 버튼 잠금 → 요청 → 목록 다시 불러오기(합계/게이지 갱신) → 헤더 배지에 알림.
   * 실패하면 서버 메시지를 화면에 보여 줍니다.
   */
  async function runChange(change: () => Promise<unknown>) {
    setIsBusy(true);
    setErrorMessage("");

    try {
      await change();
      applySummary(await requestJson<ShoppingPackage>("/api/package"));
      notifyPackageChanged();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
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

    runChange(() =>
      requestJson("/api/package", { method: "PATCH", body: { targetBudget } }),
    );
  }

  /**
   * - / + 버튼: 바뀐 수량을 서버에 저장
   */
  function handleQuantityChange(productId: string, quantity: number) {
    runChange(() =>
      requestJson(`/api/package/${encodeURIComponent(productId)}`, {
        method: "PATCH",
        body: { quantity },
      }),
    );
  }

  /**
   * 삭제 버튼: 상품 한 개 빼기
   */
  function handleItemRemove(productId: string) {
    runChange(() =>
      requestJson(`/api/package/${encodeURIComponent(productId)}`, {
        method: "DELETE",
      }),
    );
  }

  /**
   * 전체 비우기: 실수 방지를 위해 확인창을 먼저 띄웁니다.
   */
  function handleClearClick() {
    if (!window.confirm("패키지를 모두 비울까요?")) {
      return;
    }

    runChange(() => requestJson("/api/package", { method: "DELETE" }));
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
      isChecked ? new Set() : new Set(summary?.items.map((item) => item.product.id)),
    );
  }

  if (!summary) {
    return (
      <p className="py-10 text-center text-gray-500">
        {errorMessage || "패키지를 불러오는 중이에요."}
      </p>
    );
  }

  const selectedItems = summary.items.filter((item) => !uncheckedIds.has(item.product.id));
  const selectedAmount = selectedItems.reduce((sum, item) => sum + getLineTotal(item), 0);
  const isAllChecked =
    summary.items.length > 0 && selectedItems.length === summary.items.length;

  /**
   * 주문하기: 체크된 상품 id 들을 쉼표로 이어 주문서 주소에 실어 보냅니다.
   */
  function handleOrderClick() {
    const productIds = selectedItems.map((item) => item.product.id);
    router.push(`/checkout?items=${encodeURIComponent(productIds.join(","))}`);
  }

  return (
    <div>
      <section className="rounded-md border border-gray-300 p-5">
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
            className="w-48 rounded border border-gray-300 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={handleBudgetSave}
            disabled={isBusy}
            className="rounded border border-gray-400 px-4 text-sm disabled:opacity-50"
          >
            예산 저장
          </button>
        </div>

        <BudgetGauge totalAmount={summary.totalAmount} targetBudget={summary.targetBudget} />
      </section>

      {errorMessage && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {errorMessage}
        </p>
      )}

      {summary.items.length === 0 ? (
        <div className="mt-6 rounded-md border border-gray-300 py-12 text-center text-gray-500">
          <p>패키지가 비어 있어요.</p>
          <Link href="/products" className="mt-3 inline-block text-sm underline">
            상품 둘러보기
          </Link>
        </div>
      ) : (
        <table className="mt-6 w-full border border-gray-300 text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="w-10 p-3">
                <input
                  type="checkbox"
                  aria-label="전체 선택"
                  checked={isAllChecked}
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
            {summary.items.map((item) => (
              <tr key={item.product.id} className="border-t border-gray-200">
                <td className="p-3">
                  <input
                    type="checkbox"
                    aria-label={`${item.product.name} 선택`}
                    checked={!uncheckedIds.has(item.product.id)}
                    onChange={() => handleCheckToggle(item.product.id)}
                  />
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden bg-gray-100">
                      {item.product.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.product.imageUrl} alt="" className="h-full w-full object-contain" />
                      )}
                    </div>
                    <div>
                      <p>{item.product.name}</p>
                      {item.product.status !== "ON_SALE" && (
                        <p className="text-xs text-red-600">품절</p>
                      )}
                    </div>
                  </div>
                </td>
                <td className="p-3">{formatPrice(item.product.price)}</td>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`${item.product.name} 수량 빼기`}
                      onClick={() => handleQuantityChange(item.product.id, item.quantity - 1)}
                      disabled={isBusy || item.quantity <= 1}
                      className="h-7 w-7 rounded border border-gray-300 disabled:opacity-40"
                    >
                      -
                    </button>
                    <span className="w-6 text-center">{item.quantity}</span>
                    <button
                      type="button"
                      aria-label={`${item.product.name} 수량 더하기`}
                      onClick={() => handleQuantityChange(item.product.id, item.quantity + 1)}
                      disabled={isBusy || item.quantity >= MAX_ITEM_QUANTITY}
                      className="h-7 w-7 rounded border border-gray-300 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </td>
                <td className="p-3">{formatPrice(getLineTotal(item))}</td>
                <td className="p-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleItemRemove(item.product.id)}
                    disabled={isBusy}
                    className="rounded border border-gray-300 px-3 py-1 disabled:opacity-50"
                  >
                    삭제
                  </button>
                </td>
              </tr>
            ))}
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

      <div className="mt-6 flex items-center justify-between">
        <button
          type="button"
          onClick={handleClearClick}
          disabled={isBusy || summary.items.length === 0}
          className="rounded border border-gray-400 px-4 py-2 text-sm disabled:opacity-50"
        >
          전체 비우기
        </button>

        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">
            선택 {selectedItems.length}개 · {formatPrice(selectedAmount)}
          </span>
          <button
            type="button"
            onClick={handleOrderClick}
            disabled={isBusy || selectedItems.length === 0}
            className="rounded bg-gray-800 px-10 py-3 text-sm text-white hover:bg-gray-700 disabled:opacity-50"
          >
            주문하기
          </button>
        </div>
      </div>
    </div>
  );
}
