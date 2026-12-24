"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  createProductAction,
  updateProductAction,
} from "@/app/actions/admin-product-actions";

import type { FormEvent, ReactNode } from "react";
import type { Product } from "@/types/product";

type Props = {
  product?: Product;
};

const INPUT_CLASS =
  "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-500";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="block text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}

export default function AdminProductForm({ product }: Props) {
  const router = useRouter();
  const isEditMode = product !== undefined;

  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? "");

  const [imageError, setImageError] = useState(false);

  const [stock, setStock] = useState(String(product?.stock ?? 0));

  const [status, setStatus] = useState(product?.status ?? "SOLD_OUT");

  const isSoldOut = Number(stock) === 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isPending) {
      return;
    }

    const formData = new FormData(event.currentTarget);

    formData.set("status", isSoldOut ? "SOLD_OUT" : status);

    setIsPending(true);
    setError("");

    try {
      const result = product
        ? await updateProductAction(product.id, formData)
        : await createProductAction(formData);

      if (!result.ok) {
        setError(result.message);
        return;
      }

      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("상품 저장 중 오류가 발생했어요.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 기본 상품 정보 */}
      <section className="space-y-4 rounded-lg border p-6">
        <h2 className="text-lg font-semibold">기본 상품 정보</h2>

        <Field label="상품명 *">
          <input
            name="name"
            required
            maxLength={200}
            defaultValue={product?.name}
            placeholder="상품명을 입력해 주세요."
            className={INPUT_CLASS}
          />
        </Field>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="브랜드 *">
            <select
              name="brand"
              defaultValue={product?.brand ?? "다이소"}
              disabled={isEditMode}
              className={`${INPUT_CLASS} disabled:bg-gray-100 disabled:text-gray-600`}
            >
              <option value="다이소">다이소</option>
              <option value="이케아">이케아</option>
            </select>
          </Field>

          <Field label="품번 *">
            <input
              name="productCode"
              required
              maxLength={40}
              pattern={"[a-zA-Z0-9._\\-]+"}
              defaultValue={product?.productCode}
              readOnly={isEditMode}
              placeholder="예: 1024076"
              className={`${INPUT_CLASS} read-only:bg-gray-100 read-only:text-gray-600 read-only:placeholder:text-gray-600`}
            />
          </Field>

          <Field label="카테고리 *">
            <select
              name="category"
              defaultValue={product?.category ?? "수납함"}
              className={INPUT_CLASS}
            >
              <option value="수납함">수납함</option>
              <option value="주방 정리용품">주방 정리용품</option>
              <option value="조명">조명</option>
            </select>
          </Field>

          <Field label="판매 가격 (원) *">
            <input
              name="price"
              type="number"
              min={0}
              max={2147483647}
              step={1}
              required
              defaultValue={product?.price}
              className={INPUT_CLASS}
            />
          </Field>

          <Field label="평점 (0~5)">
            <input
              name="rating"
              type="number"
              min={0}
              max={5}
              step={0.1}
              defaultValue={product?.rating ?? ""}
              className={INPUT_CLASS}
            />
          </Field>
        </div>
      </section>

      {/* 상품 치수 */}
      <section className="space-y-4 rounded-lg border p-6">
        <h2 className="text-lg font-semibold">상품 치수 (cm)</h2>

        <p className="text-sm text-gray-500">
          치수 정보가 없다면 비워 두어도 됩니다.
        </p>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              name: "width",
              label: "가로",
              value: product?.width,
            },
            {
              name: "depth",
              label: "깊이",
              value: product?.depth,
            },
            {
              name: "height",
              label: "높이",
              value: product?.height,
            },
          ].map((field) => (
            <Field key={field.name} label={field.label}>
              <input
                name={field.name}
                type="number"
                min={0.1}
                max={99999.9}
                step={0.1}
                defaultValue={field.value ?? ""}
                className={INPUT_CLASS}
              />
            </Field>
          ))}
        </div>
      </section>

      {/* 재고 및 판매 상태 */}
      <section className="space-y-4 rounded-lg border p-6">
        <h2 className="text-lg font-semibold">재고 및 판매 정보</h2>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="재고 수량 *">
            <input
              name="stock"
              type="number"
              min={0}
              max={2147483647}
              step={1}
              required
              value={stock}
              onChange={(event) => setStock(event.target.value)}
              className={INPUT_CLASS}
            />
          </Field>

          <Field label="판매 상태 *">
            <select
              name="status"
              value={isSoldOut ? "SOLD_OUT" : status}
              disabled={isSoldOut}
              onChange={(event) =>
                setStatus(
                  event.target.value === "ON_SALE" ? "ON_SALE" : "SOLD_OUT",
                )
              }
              className={`${INPUT_CLASS} disabled:bg-gray-100`}
            >
              <option value="ON_SALE">판매중</option>
              <option value="SOLD_OUT">품절</option>
            </select>
          </Field>
        </div>

        {isSoldOut && (
          <p className="text-sm text-red-600">
            재고가 0개인 상품은 자동으로 품절 처리됩니다.
          </p>
        )}
      </section>

      {/* 이미지 및 상세 정보 */}
      <section className="space-y-4 rounded-lg border p-6">
        <h2 className="text-lg font-semibold">이미지 및 상세 정보</h2>

        <div className="flex flex-col gap-4 md:flex-row">
          <div className="flex h-40 w-40 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-gray-50">
            {/^https?:\/\//i.test(imageUrl) && !imageError ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={imageUrl}
                alt="상품 이미지 미리보기"
                onError={() => setImageError(true)}
                className="h-full w-full object-contain"
              />
            ) : (
              <span className="text-sm text-gray-600">이미지 미리보기</span>
            )}
          </div>

          <div className="flex-1 space-y-4">
            <Field label="이미지 URL">
              <input
                name="imageUrl"
                type="url"
                value={imageUrl}
                onChange={(event) => {
                  setImageUrl(event.target.value);
                  setImageError(false);
                }}
                placeholder="https://..."
                className={INPUT_CLASS}
              />
            </Field>

            <Field label="원본 상품 URL">
              <input
                name="sourceUrl"
                type="url"
                defaultValue={product?.sourceUrl ?? ""}
                placeholder="https://..."
                className={INPUT_CLASS}
              />
            </Field>
          </div>
        </div>

        <Field label="상품 설명">
          <textarea
            name="description"
            rows={5}
            maxLength={5000}
            defaultValue={product?.description ?? ""}
            placeholder="상품 상세 설명을 입력해 주세요."
            className={INPUT_CLASS}
          />
        </Field>

        <Field label="검색 태그">
          <input
            name="tags"
            defaultValue={product?.tags.join(", ") ?? ""}
            placeholder="수납, 정리, 자취 필수품"
            className={INPUT_CLASS}
          />
        </Field>

        <p className="text-xs text-gray-500">태그는 쉼표(,)로 구분해 주세요.</p>
      </section>

      {error && (
        <p
          role="alert"
          className="rounded-md bg-red-50 p-4 text-sm text-red-600"
        >
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <Link
          href="/admin/products"
          className="rounded-md border px-5 py-2.5 text-sm"
        >
          취소
        </Link>

        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
        >
          {isPending ? "저장 중..." : isEditMode ? "상품 수정" : "상품 등록"}
        </button>
      </div>
    </form>
  );
}
