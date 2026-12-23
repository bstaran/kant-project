import RecommendedPackageCard from "./recommended-package-card";

import { getRecommendedPackages } from "@/lib/mock-recommended-packages";

export default function RecommendedPackageSection() {
  const recommendedPackages = getRecommendedPackages();

  if (recommendedPackages.length === 0) {
    return null;
  }

  return (
    <section className="py-10">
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
