"use server";

import { pool } from "@/lib/db";
import { listProductsByIds } from "@/lib/products/product-service";
import { normalizeRecentIds } from "@/lib/products/recently-viewed";
import { runAction } from "@/lib/run-action";

export async function getRecentProductsAction(productIds: string[]) {
  const ids = normalizeRecentIds(productIds);
  return runAction(() => listProductsByIds(pool, ids));
}
