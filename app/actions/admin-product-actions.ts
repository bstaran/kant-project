"use server";

import { revalidatePath } from "next/cache";

import {
  createAdminProduct,
  getAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
  toggleAdminProductStatus,
} from "@/lib/admin/admin-product-service";

import { pool } from "@/lib/db";
import { requireAdminId } from "@/lib/require-auth";
import { runAction } from "@/lib/run-action";

import {
  parseCreateProductInput,
  parseUpdateProductInput,
} from "@/lib/validation/admin-product-input";

function revalidateProductPages(productId: string) {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/search");
  revalidatePath("/admin/products");

  revalidatePath(`/products/${encodeURIComponent(productId)}`);

  revalidatePath(`/admin/products/${encodeURIComponent(productId)}/edit`);
}

export async function createProductAction(formData: FormData) {
  const result = await runAction(async () => {
    await requireAdminId();

    const input = parseCreateProductInput(formData);

    return createAdminProduct(pool, input);
  });

  if (result.ok) {
    revalidateProductPages(result.data.id);
  }

  return result;
}

export async function updateProductAction(
  productId: string,
  formData: FormData,
) {
  const result = await runAction(async () => {
    await requireAdminId();

    const product = await getAdminProduct(pool, productId);

    const input = parseUpdateProductInput(formData, product);

    return updateAdminProduct(pool, productId, input);
  });

  if (result.ok) {
    revalidateProductPages(productId);
  }

  return result;
}

// 상품 삭제
export async function deleteProductAction(productId: string) {
  const result = await runAction(async () => {
    await requireAdminId();

    await deleteAdminProduct(pool, productId);

    return { id: productId };
  });

  if (result.ok) {
    revalidateProductPages(productId);
  }

  return result;
}

// 품절 상태 전환
export async function toggleProductStatusAction(productId: string) {
  const result = await runAction(async () => {
    await requireAdminId();

    return toggleAdminProductStatus(pool, productId);
  });

  if (result.ok) {
    revalidateProductPages(productId);
  }

  return result;
}
