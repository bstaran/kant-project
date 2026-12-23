"use server";

import { revalidatePath } from "next/cache";

import {
  createAdminProduct,
  getAdminProduct,
  updateAdminProduct,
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
