import Link from "next/link";

import AdminProductDeleteButton from "@/components/admin/admin-product-delete-button";
import AdminProductStatusToggle from "@/components/admin/admin-product-status-toggle";

import type { PaginatedResult } from "@/types/pagination";
import type { Product } from "@/types/product";

type Props = {
  productList: PaginatedResult<Product>;
};

export default function AdminProductList({ productList }: Props) {
  const { items, totalCount } = productList;

  return (
    <section>
      <p className="mb-4 text-sm text-gray-600">
        검색 결과 총{" "}
        <strong className="text-gray-900">
          {totalCount.toLocaleString("ko-KR")}
        </strong>
        개
      </p>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed py-16 text-center">
          <p className="font-medium">조회된 상품이 없습니다.</p>
          <p className="mt-2 text-sm text-gray-500">
            검색 조건을 변경하거나 상품을 등록해 주세요.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white text-gray-900">
          <table className="w-full whitespace-nowrap text-sm">
            <thead className="border-b bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 text-left">상품 정보</th>
                <th className="px-4 py-3 text-left">브랜드</th>
                <th className="px-4 py-3 text-left">카테고리</th>
                <th className="px-4 py-3 text-right">가격</th>
                <th className="px-4 py-3 text-center">재고</th>
                <th className="px-4 py-3 text-center">판매 상태</th>
                <th className="px-4 py-3 text-center">관리</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {items.map((product) => {
                const isSoldOut =
                  product.status === "SOLD_OUT" || product.stock <= 0;

                return (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded border bg-gray-100">
                          {product.imageUrl ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <span className="text-xs text-gray-400">
                              이미지 없음
                            </span>
                          )}
                        </div>

                        <div className="max-w-64">
                          <p className="whitespace-normal font-medium">
                            {product.name}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            품번: {product.productCode}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">{product.brand}</td>

                    <td className="px-4 py-4">{product.category}</td>

                    <td className="px-4 py-4 text-right">
                      {product.price.toLocaleString("ko-KR")}원
                    </td>

                    <td className="px-4 py-4 text-center">
                      <span
                        className={
                          product.stock <= 0
                            ? "font-semibold text-red-600"
                            : "text-gray-700"
                        }
                      >
                        {product.stock}개
                      </span>
                    </td>

                    <td className="px-4 py-4 text-center">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          isSoldOut
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {isSoldOut ? "품절" : "판매중"}
                      </span>
                      <div className="mt-2">
                        <AdminProductStatusToggle
                          productId={product.id}
                          status={product.status}
                          stock={product.stock}
                        />
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex justify-center gap-2">
                        <Link
                          href={`/products/${encodeURIComponent(product.id)}`}
                          className="rounded border px-3 py-1.5 hover:bg-gray-100"
                        >
                          보기
                        </Link>

                        <Link
                          href={`/admin/products/${encodeURIComponent(product.id)}/edit`}
                          className="rounded border px-3 py-1.5 hover:bg-gray-100"
                        >
                          수정
                        </Link>
                        <AdminProductDeleteButton
                          productId={product.id}
                          productName={product.name}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
