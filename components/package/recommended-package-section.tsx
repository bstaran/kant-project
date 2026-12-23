import { connection } from "next/server";

import RecommendedPackageCard from "./recommended-package-card";

import { getRecommendedPackages } from "@/lib/recommended-packages";

export default async function RecommendedPackageSection() {
  await connection();

  const recommendedPackages = await getRecommendedPackages();

  if (recommendedPackages.length === 0) {
    return (
      <p className="text-sm text-gray-500">아직 등록된 추천 패키지가 없어요.</p>
    );
  }

  return (
    <section className="mb-10">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">공식 추천 패키지</h2>

        <p className="mt-2 text-sm text-gray-500">
          내 예산과 생활 스타일에 맞는 자취 패키지를 만나보세요.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {recommendedPackages.map((item) => (
          <RecommendedPackageCard key={item.id} recommendedPackage={item} />
        ))}
      </div>
    </section>
  );
}
