import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ChevronRight, Search } from "lucide-react";

import RecommendedPackageSection from "@/components/package/recommended-package-section";
import DimensionFields from "@/components/products/dimension-fields";
import Button from "@/components/ui/button";
import RecentlyViewedProducts from "@/components/products/recently-viewed-products";
import ProductGrid from "@/components/products/product-grid";
import { pool } from "@/lib/db";
import { listProducts } from "@/lib/products/product-service";
import type { ProductSort } from "@/types/product";

import Welcome from "./welcome";
import "./home.css";

async function HomeProducts({ sort }: { sort: ProductSort }) {
  await connection();
  const result = await listProducts(pool, { sort, page: 1, limit: 4 }).catch(() => null);
  if (!result) {
    return <p role="status">상품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>;
  }
  return result.items.length ? (
    <ProductGrid products={result.items} />
  ) : (
    <p>아직 등록된 상품이 없어요.</p>
  );
}

function Collection({
  id,
  name,
  sort,
  icon,
}: {
  id: string;
  name: string;
  sort: ProductSort;
  icon: string;
}) {
  return (
    <section id={id} className="collection">
      <div className="flex items-center justify-between">
        <h2>
          <Image
            src={`/banggut/icons/${icon}.webp`}
            alt=""
            unoptimized
            width={40}
            height={40}
          />
          {name}
        </h2>
        <Link href={`/products?sort=${sort}`}>
          전체 보기 <ChevronRight size={16} />
        </Link>
      </div>
      <Suspense
        fallback={<div className="product-loading" aria-label="상품 불러오는 중" />}
      >
        <HomeProducts sort={sort} />
      </Suspense>
    </section>
  );
}

function SpaceFinder() {
  return (
    <section className="space-finder" aria-labelledby="space-title">
      <div>
        <Image
          src="/banggut/icons/measure.webp"
          width={128}
          height={128}
          unoptimized
          alt=""
        />
        <div>
          <h2 id="space-title">내 공간에 쏙 들어갈까?</h2>
          <p>
            공간의 크기를 입력해 보세요. <br />
            아는 치수만 넣어도 돼요.
          </p>
        </div>
      </div>
      <form action="/products" aria-labelledby="space-title">
        <DimensionFields showUnit />
        <Button type="submit" variant="secondary">
          <Search size={18} aria-hidden="true" />
          맞는 상품 찾기
        </Button>
      </form>
    </section>
  );
}

export default function HomePage() {
  return (
    <main className="wrap home">
      <Welcome />
      <section id="packages" className="collection">
        <h2>
          <Image src="/banggut/icons/gift.webp" alt="" unoptimized width={40} height={40} />
          예산별 추천 패키지
        </h2>
        <Suspense
          fallback={<div className="kit-loading" aria-label="패키지 불러오는 중" />}
        >
          <RecommendedPackageSection />
        </Suspense>
      </section>
      <Collection id="picks" name="평점 높은 꿀템" sort="rating-desc" icon="star" />
      <RecentlyViewedProducts />
      <SpaceFinder />
      <Collection id="new" name="새로 들어온 상품" sort="latest" icon="new" />
    </main>
  );
}
