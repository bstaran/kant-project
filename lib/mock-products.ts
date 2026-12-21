import dataset from "@/data/08_daiso_ikea.json";

import type {
  Product,
  RawProduct,
  ProductBrand,
  ProductCategory,
} from "@/types/product";

// 원본 카테고리를 서비스 카테고리로 통합
function normalizeCategory(category: string): ProductCategory {
  switch (category) {
    case "리빙박스/다용도정리함":
    case "서류/미디어수납함":
    case "의류수납함":
    case "보조수납함":
      return "수납함";

    case "주방걸이":
    case "주방선반":
    case "내부 수납 솔루션 및 부품":
    case "벽걸이정리용품":
    case "식기수납/건조대":
    case "서랍 정리 칸막이":
    case "40cm 서랍용 커트러리 정리함":
      return "주방 정리용품";

    case "스탠드/무드등":
    case "탁상 단스탠드":
    case "LED조명":
      return "조명";

    default:
      throw new Error(`알 수 없는 카테고리: ${category}`);
  }
}

// 브랜드 확인
function normalizeBrand(brand: string): ProductBrand {
  if (brand === "다이소" || brand === "이케아") {
    return brand;
  }

  throw new Error(`알 수 없는 브랜드: ${brand}`);
}

// 원본 JSON을 화면용 상품 데이터로 변환
export const mockProducts: Product[] = dataset.items.map(
  (item: RawProduct, index): Product => ({
    id: index + 1,
    sourceId: item.id,
    productCode: item.product_code,
    name: item.name,
    brand: normalizeBrand(item.brand),
    category: normalizeCategory(item.category),
    price: item.price,
    rating: item.rating,

    width: item.dimensions_cm.w,
    depth: item.dimensions_cm.d,
    height: item.dimensions_cm.h,

    imageUrl: item.image_url,
    sourceUrl: item.source_url,
    tags: item.tags,

    // 개발용 임시 데이터
    stock: 30,
    status: "ON_SALE",
    description: "",
    createdAt: "",
  }),
);
