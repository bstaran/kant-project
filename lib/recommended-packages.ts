import "server-only";

import { pool } from "@/lib/db";
import { getProduct } from "@/lib/products/product-service";
import { ServiceError } from "@/lib/service-error";

import type {
  RecommendedPackage,
  RecommendedPackageDetail,
  RecommendedPackageItem,
} from "@/types/recommended-package";

export const recommendedPackages: RecommendedPackage[] = [
  {
    id: 1,
    name: "가성비 입문 패키지",
    description: "부담 없는 가격으로 시작하는 자취 필수 생활용품",
    targetBudget: 30000,
    items: [
      { productId: "daiso:1024076", quantity: 1 },
      { productId: "daiso:1083696", quantity: 1 },
      { productId: "daiso:1069790", quantity: 1 },
    ],
  },
  {
    id: 2,
    name: "공간 활용 패키지",
    description: "좁은 자취방을 효율적으로 활용하는 실속 구성",
    targetBudget: 50000,
    items: [
      { productId: "ikea:702.628.28", quantity: 1 },
      { productId: "ikea:003.133.22", quantity: 1 },
      { productId: "ikea:302.838.99", quantity: 1 },
    ],
  },
  {
    id: 3,
    name: "감성 자취방 패키지",
    description: "수납과 인테리어를 함께 고려한 프리미엄 구성",
    targetBudget: 150000,
    items: [
      { productId: "ikea:295.611.99", quantity: 1 },
      { productId: "ikea:505.361.60", quantity: 1 },
      { productId: "ikea:806.012.72", quantity: 1 },
    ],
  },
];

async function findPackageProduct(item: RecommendedPackageItem) {
  try {
    const product = await getProduct(pool, item.productId);

    return {
      product,
      quantity: item.quantity,
    };
  } catch (error) {
    if (error instanceof ServiceError && error.status === 404) {
      return null;
    }

    throw error;
  }
}

export async function getRecommendedPackages(): Promise<
  RecommendedPackageDetail[]
> {
  return Promise.all(
    recommendedPackages.map(async (item) => {
      const results = await Promise.all(item.items.map(findPackageProduct));

      const products = results.filter((product) => product !== null);

      const totalPrice = products.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0,
      );

      const totalQuantity = products.reduce(
        (sum, item) => sum + item.quantity,
        0,
      );

      const budgetUsage =
        item.targetBudget > 0 ? (totalPrice / item.targetBudget) * 100 : 0;

      const isAvailable =
        products.length === item.items.length &&
        products.length > 0 &&
        products.every(
          ({ product, quantity }) =>
            product.status === "ON_SALE" && product.stock >= quantity,
        );

      return {
        ...item,
        items: products,
        totalPrice,
        totalQuantity,
        budgetUsage,
        isAvailable,
      };
    }),
  );
}
