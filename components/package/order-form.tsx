"use client";

/**
 * 주문서 화면 본체 (와이어프레임 6페이지)
 *
 * 1) 주소의 ?items= 에 담긴 상품 id 로, 패키지에서 주문할 상품만 골라 보여 줍니다.
 * 2) 받는 사람 / 연락처 / 주소를 입력받습니다.
 * 3) 결제하기 → POST /api/orders (모의 결제) → 성공하면 /checkout/complete?orderId=주문id 완료 화면으로 이동
 *
 * 중복 주문 방지: 결제 요청이 진행되는 동안 버튼을 disabled 로 바꾸고,
 * 아주 빠른 연타까지 막기 위해 useRef 로 한 번 더 잠급니다.
 * (서버도 트랜잭션으로 한 번 더 막기 때문에 이중 안전장치입니다)
 */
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { getErrorMessage, requestJson } from "@/lib/api-client";
import { formatPrice } from "@/lib/format";
import { getLineTotal } from "@/lib/package/get-line-total";

import type { FormEvent } from "react";
import type { OrderDetail } from "@/types/order";
import type { PackageItem, ShoppingPackage } from "@/types/package";

import { notifyPackageChanged } from "./package-events";

/**
 * "a,b,c" → ["a", "b", "c"]. 값이 없으면 빈 배열
 */
function parseSelectedIds(value: string | null): string[] {
  return (value ?? "").split(",").filter((productId) => productId !== "");
}

export default function OrderForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedParam = searchParams.get("items");
  const [items, setItems] = useState<PackageItem[] | null>(null);
  const [receiverName, setReceiverName] = useState("");
  const [receiverPhone, setReceiverPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  // NOTE: state 반영 전 빠른 연타까지 막기 위해 ref로 한 번 더 잠급니다.
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    const selectedIds = parseSelectedIds(selectedParam);

    async function loadItems() {
      try {
        const summary = await requestJson<ShoppingPackage>("/api/package");
        setItems(
          summary.items.filter((item) =>
            selectedIds.length === 0 ? true : selectedIds.includes(item.product.id),
          ),
        );
      } catch (error) {
        setErrorMessage(getErrorMessage(error));
      }
    }

    loadItems();
  }, [selectedParam]);

  /**
   * 결제하기 버튼 처리
   * 1) 이미 결제 중이면 무시 (중복 주문 방지)
   * 2) 빈칸 확인 (서버도 다시 검증함)
   * 3) POST /api/orders → 성공하면 배지 갱신 후 완료 화면으로 이동
   *    (replace 를 써서 뒤로 가기로 주문서에 돌아와 다시 결제하는 일을 줄임)
   * 4) 실패하면 오류 문구를 보여 주고 버튼을 다시 풀어 줌
   */
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmittingRef.current || !items) {
      return;
    }

    if (!receiverName.trim() || !receiverPhone.trim() || !shippingAddress.trim()) {
      setErrorMessage("배송지와 연락처를 모두 입력해 주세요.");
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const order = await requestJson<OrderDetail>("/api/orders", {
        method: "POST",
        body: {
          productIds: items.map((item) => item.product.id),
          receiverName,
          receiverPhone,
          shippingAddress,
        },
      });
      notifyPackageChanged();
      router.replace(`/checkout/complete?orderId=${order.id}`);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  if (!items) {
    return (
      <p className="py-10 text-center text-gray-500">
        {errorMessage || "주문 상품을 불러오는 중이에요."}
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <p className="py-10 text-center text-gray-500">
        주문할 상품이 없어요. 장바구니에서 상품을 선택해 주세요.
      </p>
    );
  }

  const totalAmount = items.reduce((sum, item) => sum + getLineTotal(item), 0);

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2 className="mb-3 text-lg font-semibold">주문 상품</h2>
      <table className="w-full border border-gray-300 text-sm">
        <thead className="bg-gray-100 text-left">
          <tr>
            <th className="p-3">상품</th>
            <th className="p-3">수량</th>
            <th className="p-3">금액</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.product.id} className="border-t border-gray-200">
              <td className="p-3">{item.product.name}</td>
              <td className="p-3">{item.quantity}</td>
              <td className="p-3">{formatPrice(getLineTotal(item))}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-gray-300 font-semibold">
            <td className="p-3" colSpan={2}>
              주문 합계
            </td>
            <td className="p-3">{formatPrice(totalAmount)}</td>
          </tr>
        </tfoot>
      </table>

      <h2 className="mb-3 mt-8 text-lg font-semibold">배송 정보</h2>
      <div className="grid gap-4">
        <label className="grid gap-1 text-sm">
          받는 사람
          <input
            value={receiverName}
            onChange={(event) => setReceiverName(event.target.value)}
            maxLength={50}
            className="rounded border border-gray-300 px-3 py-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          연락처
          <input
            type="tel"
            value={receiverPhone}
            onChange={(event) => setReceiverPhone(event.target.value)}
            placeholder="010-0000-0000"
            maxLength={20}
            className="rounded border border-gray-300 px-3 py-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          주소
          <input
            value={shippingAddress}
            onChange={(event) => setShippingAddress(event.target.value)}
            maxLength={255}
            className="rounded border border-gray-300 px-3 py-2"
          />
        </label>
      </div>

      {errorMessage && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {errorMessage}
        </p>
      )}

      <div className="mt-8 flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-gray-800 px-12 py-3 text-sm text-white hover:bg-gray-700 disabled:opacity-50"
        >
          {isSubmitting ? "결제 처리 중..." : `${formatPrice(totalAmount)} 결제하기`}
        </button>
      </div>
    </form>
  );
}
