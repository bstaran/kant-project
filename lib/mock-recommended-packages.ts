import { mockProducts } from "@/lib/mock-products";

import type {
  RecommendedPackage,
  RecommendedPackageDetail,
} from "@/types/recommended-package";

export const mockRecommendedPackages: RecommendedPackage[] = [
  {
    id: 1,
    name: "가성비 입문 패키지",
    description: "부담 없는 가격으로 시작하는 자취 필수 생활용품",
    targetBudget: 30000,
    items: [
      { productId: 1, quantity: 1 },
      { productId: 7, quantity: 1 },
      { productId: 12, quantity: 1 },
    ],
  },
  {
    id: 2,
    name: "공간 활용 패키지",
    description: "좁은 자취방을 효율적으로 활용하는 실속 구성",
    targetBudget: 50000,
    items: [
      { productId: 16, quantity: 1 },
      { productId: 23, quantity: 1 },
      { productId: 26, quantity: 1 },
    ],
  },
  {
    id: 3,
    name: "감성 자취방 패키지",
    description: "수납과 인테리어를 함께 고려한 프리미엄 구성",
    targetBudget: 150000,
    items: [
      { productId: 20, quantity: 1 },
      { productId: 21, quantity: 1 },
      { productId: 27, quantity: 1 },
    ],
  },
];

export function getRecommendedPackages(): RecommendedPackageDetail[] {
  return mockRecommendedPackages.map((item) => {
    const products = item.items.flatMap((packageItem) => {
      const product = mockProducts.find(
        (product) => product.id === packageItem.productId,
      );

      if (!product) return [];

      return [
        {
          product,
          quantity: packageItem.quantity,
        },
      ];
    });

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
  });
}
