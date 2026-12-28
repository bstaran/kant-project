"use client";

/**
 * 주문서 화면 본체 (와이어프레임 6페이지)
 *
 * 1) /checkout 페이지(서버)가 DB 에서 골라 넘겨 준 주문 상품을 보여 줍니다.
 * 2) 받는 사람 / 연락처 / 주소를 입력받습니다.
 * 3) 결제하기 → Server Action (모의 결제) → 성공하면 /checkout/complete?orderId=주문id 완료 화면으로 이동
 *
 * 중복 주문 방지: 결제 요청이 진행되는 동안 버튼을 disabled 로 바꾸고,
 * 아주 빠른 연타까지 막기 위해 useRef 로 한 번 더 잠급니다.
 * (서버도 트랜잭션으로 한 번 더 막기 때문에 이중 안전장치입니다)
 */
import Link from "next/link";
import { unstable_rethrow, useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { createOrderAction } from "@/app/actions/order-actions";
import Button from "@/components/ui/button";
import TextField from "@/components/ui/text-field";
import { formatPrice } from "@/lib/format";
import { getLineTotal } from "@/lib/package/get-line-total";
import { getUnavailableReason } from "@/lib/package/package-item-availability";

import type { FormEvent } from "react";
import type { PackageItem } from "@/types/package";

export default function OrderForm({ items }: { items: PackageItem[] }) {
  const router = useRouter();
  const [receiverName, setReceiverName] = useState("");
  const [receiverPhone, setReceiverPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showMissing, setShowMissing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const missing = [
    { name: "receiver", value: receiverName },
    { name: "phone", value: receiverPhone },
    { name: "address", value: shippingAddress },
  ].find(({ value }) => !value.trim());
  const error = showMissing
    ? missing && "배송지와 연락처를 모두 입력해 주세요."
    : errorMessage;

  // NOTE: state 반영 전 빠른 연타까지 막기 위해 ref로 한 번 더 잠급니다.
  const isSubmittingRef = useRef(false);

  /**
   * 결제하기 버튼 처리
   * 1) 이미 결제 중이면 무시 (중복 주문 방지)
   * 2) 빈칸 확인 (서버도 다시 검증함)
   * 3) 성공하면 Server Action 이 완료 화면으로 이동시킴
   * 4) 실패하면 오류 문구를 보여 주고 버튼을 다시 풀어 줌
   */
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmittingRef.current) {
      return;
    }

    if (missing) {
      setShowMissing(true);
      event.currentTarget
        .querySelector<HTMLInputElement>(`[name="${missing.name}"]`)
        ?.focus();
      return;
    }

    setShowMissing(false);
    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const result = await createOrderAction({
        productIds: items.map((item) => item.product.id),
        receiverName,
        receiverPhone,
        shippingAddress,
      });

      if (result && !result.ok) {
        setErrorMessage(result.message);
        // 주문서를 연 뒤 품절되거나 재고가 줄었을 수 있어 최신 상태를 다시 읽습니다.
        router.refresh();
        isSubmittingRef.current = false;
        setIsSubmitting(false);
      }
    } catch (error) {
      // 완료 화면 이동(redirect)은 Next.js 가 처리하도록 다시 던집니다.
      unstable_rethrow(error);
      setErrorMessage("요청을 처리하지 못했어요.");
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <p className="py-10 text-center text-gray-600">
        주문할 상품이 없어요. 장바구니에서 상품을 선택해 주세요.
      </p>
    );
  }

  const hasUnavailableItem = items.some((item) => getUnavailableReason(item) !== null);
  const totalAmount = items.reduce((sum, item) => sum + getLineTotal(item), 0);

  return (
    <form className="checkout-form" onSubmit={handleSubmit} noValidate>
      <h2 className="mb-3 text-lg font-semibold">주문 상품</h2>
      <table className="w-full border border-gray-300 text-sm">
        <thead className="bg-gray-100 text-left text-gray-900">
          <tr>
            <th className="p-3">상품</th>
            <th className="p-3">수량</th>
            <th className="p-3">금액</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.product.id} className="border-t border-gray-200">
              <td className="p-3">
                <p>{item.product.name}</p>
                {getUnavailableReason(item) && (
                  <p className="text-xs font-semibold text-red-600">
                    {getUnavailableReason(item)}
                  </p>
                )}
              </td>
              <td className="p-3">{item.quantity}</td>
              <td className="p-3">{formatPrice(getLineTotal(item))}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-gray-300 bg-gray-50 font-semibold">
            <td className="p-3" colSpan={2}>
              주문 합계
            </td>
            <td className="p-3">{formatPrice(totalAmount)}</td>
          </tr>
        </tfoot>
      </table>

      {hasUnavailableItem && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          지금 구매할 수 없는 상품이 있어요.{" "}
          <Link href="/package" className="underline">
            장바구니에서 확인하기
          </Link>
        </p>
      )}

      <h2 className="mb-3 mt-8 text-lg font-semibold">배송 정보</h2>
      <div className="grid gap-4">
        <TextField
          label="받는 사람"
          name="receiver"
          value={receiverName}
          maxLength={50}
          onChange={(event) => setReceiverName(event.target.value)}
          required
          autoComplete="shipping name"
          error={
            showMissing && !receiverName.trim() ? "받는 사람을 입력해 주세요." : undefined
          }
        />
        <TextField
          label="연락처"
          name="phone"
          type="tel"
          value={receiverPhone}
          maxLength={20}
          onChange={(event) => setReceiverPhone(event.target.value)}
          required
          autoComplete="shipping tel"
          placeholder="010-0000-0000"
          error={
            showMissing && !receiverPhone.trim() ? "연락처를 입력해 주세요." : undefined
          }
        />
        <TextField
          label="주소"
          name="address"
          value={shippingAddress}
          maxLength={255}
          onChange={(event) => setShippingAddress(event.target.value)}
          required
          autoComplete="shipping street-address"
          error={
            showMissing && !shippingAddress.trim() ? "주소를 입력해 주세요." : undefined
          }
        />
      </div>

      {error && (
        <p role="alert" className="form-error mt-4">
          {error}
        </p>
      )}

      <div className="mt-8 flex justify-end">
        <Button
          type="submit"
          size="lg"
          busy={isSubmitting}
          disabled={hasUnavailableItem}
          className="w-full"
        >
          {isSubmitting ? "결제 처리 중..." : `${formatPrice(totalAmount)} 모의 결제하기`}
        </Button>
      </div>
    </form>
  );
}
