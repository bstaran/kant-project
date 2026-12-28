import { ServiceError } from "@/lib/service-error";
import { parseProductId } from "@/lib/validation/package-input";

import type { ProductId } from "@/types/product";

export type WishlistInput = {
  productId: ProductId;
  isWished: boolean;
};

export function parseWishlistInput(productId: unknown, isWished: unknown): WishlistInput {
  if (typeof isWished !== "boolean") {
    throw new ServiceError({
      status: 400,
      code: "VALIDATION_ERROR",
      message: "요청 형식이 올바르지 않아요.",
    });
  }

  return { productId: parseProductId(productId), isWished };
}
