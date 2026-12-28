import type { Product } from "@/types/product";

export type Dimensions = { width: number; depth: number; height: number };
export const cup: Dimensions = { width: 10, depth: 10, height: 11 };
export const axes = [
  ["width", "가로"],
  ["depth", "깊이"],
  ["height", "높이"],
] as const;

export function getDimensions({
  width,
  depth,
  height,
}: Pick<Product, keyof Dimensions>): Dimensions | null {
  if (!width || !depth || !height || width < 0 || depth < 0 || height < 0) return null;
  return { width, depth, height };
}

export function checkShelf(product: Dimensions, shelf: Dimensions) {
  // 소수점 한 자리까지의 cm를 정수 mm로 비교해 경계값에서 반올림 오류를 피합니다.
  const mm = (value: number) => Math.round(value * 10);
  const shortages = axes.flatMap(([key, label]) => {
    const missing = mm(product[key]) - mm(shelf[key]);
    return missing > 0 ? [`${label} ${missing / 10}cm`] : [];
  });
  return {
    shortages,
    count: shortages.length ? 0 : Math.floor(mm(shelf.width) / mm(product.width)),
  };
}
