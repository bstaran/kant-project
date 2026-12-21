import Link from "next/link";
import ProductCard from "@/components/products/product-card";
import { mockProducts } from "@/lib/mock-products";

export default function HomePage() {
  // 추천 상품: 평점 높은 순 3개
  const recommendedProducts = [...mockProducts]
    .sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1))
    .slice(0, 3);

  // 신상품: 최근 등록 순 3개
  const newProducts = [...mockProducts]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 3);

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* 메인 배너 */}
        <section className="mb-10">
          <div className="flex aspect-[4/1] items-center justify-center border border-gray-300 bg-gray-200 text-gray-500">
            배너 이미지
          </div>

          <div className="mt-4 flex items-center justify-between gap-4">
            <p className="text-lg">내 공간과 예산에 딱 맞는 자취방 꿀템</p>

            <Link
              href="/products"
              className="shrink-0 rounded bg-gray-800 px-5 py-3 text-sm text-white hover:bg-gray-700"
            >
              전체 상품 보기
            </Link>
          </div>
        </section>

        {/* 추천 상품 */}
        <section className="mb-10">
          <div className="mb-4 flex items-center gap-3">
            <h2 className="text-2xl font-bold">추천 상품</h2>
            <span className="text-sm text-gray-500">평점 높은 순</span>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recommendedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* 신상품 */}
        <section>
          <div className="mb-4 flex items-center gap-3">
            <h2 className="text-2xl font-bold">신상품</h2>
            <span className="text-sm text-gray-500">최근 등록 순</span>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {newProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
