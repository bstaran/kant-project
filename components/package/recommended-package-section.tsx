import { connection } from "next/server";

import { getRecommendedPackages, recommendedPackages } from "@/lib/recommended-packages";

import RecommendedPackageCard from "./recommended-package-card";

export default async function RecommendedPackageSection() {
  await connection();
  const packages = await getRecommendedPackages().catch(() => null);

  return (
    <div className="kits">
      {recommendedPackages.map((item) => (
        <RecommendedPackageCard
          key={item.id}
          summary={item}
          detail={packages?.find((entry) => entry.id === item.id)}
        />
      ))}
    </div>
  );
}
