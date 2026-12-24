/**
 * 관리자 상품 관리 비즈니스 로직
 */

import { getProduct, listProducts } from "@/lib/products/product-service";

import { ServiceError } from "@/lib/service-error";

import type { Queryable } from "@/lib/db-types";
import type { ProductQuery } from "@/lib/products/product-service";
import type { PaginatedResult } from "@/types/pagination";
import type {
  CreateProductRequest,
  Product,
  ProductId,
  UpdateProductRequest,
} from "@/types/product";

export async function listAdminProducts(
  db: Queryable,
  filter: ProductQuery,
): Promise<PaginatedResult<Product>> {
  return listProducts(db, filter);
}

export async function getAdminProduct(
  db: Queryable,
  productId: ProductId,
): Promise<Product> {
  return getProduct(db, productId);
}

export async function createAdminProduct(
  db: Queryable,
  input: CreateProductRequest,
): Promise<Product> {
  const result = await db.query<{ id: string }>(
    `INSERT INTO product (
       id,
       name,
       brand,
       product_code,
       category,
       price,
       width_cm,
       depth_cm,
       height_cm,
       rating,
       tags,
       image_url,
       source_url,
       description,
       stock,
       sale_status
     )
     VALUES (
       $1, $2, $3, $4, $5, $6,
       $7, $8, $9, $10, $11, $12,
       $13, $14, $15, $16
     )
     ON CONFLICT (id) DO NOTHING
     RETURNING id`,
    [
      input.id,
      input.name,
      input.brand,
      input.productCode,
      input.category,
      input.price,
      input.width,
      input.depth,
      input.height,
      input.rating,
      input.tags,
      input.imageUrl,
      input.sourceUrl,
      input.description,
      input.stock,
      input.status,
    ],
  );

  if (result.rows.length === 0) {
    throw new ServiceError({
      status: 409,
      code: "PRODUCT_ALREADY_EXISTS",
      message: "동일한 브랜드와 품번의 상품이 이미 존재해요.",
    });
  }

  return getProduct(db, input.id);
}

export async function updateAdminProduct(
  db: Queryable,
  productId: ProductId,
  input: UpdateProductRequest,
): Promise<Product> {
  const result = await db.query<{ id: string }>(
    `UPDATE product
     SET
       name = $2,
       category = $3,
       price = $4,
       width_cm = $5,
       depth_cm = $6,
       height_cm = $7,
       rating = $8,
       tags = $9,
       image_url = $10,
       source_url = $11,
       description = $12,
       stock = $13,
       sale_status = CASE
         WHEN $13::integer = 0 THEN 'SOLD_OUT'
         ELSE $14
       END
     WHERE id = $1
     RETURNING id`,
    [
      productId,
      input.name,
      input.category,
      input.price,
      input.width,
      input.depth,
      input.height,
      input.rating,
      input.tags,
      input.imageUrl,
      input.sourceUrl,
      input.description,
      input.stock,
      input.status,
    ],
  );

  if (result.rows.length === 0) {
    throw new ServiceError({
      status: 404,
      code: "PRODUCT_NOT_FOUND",
      message: "수정할 상품을 찾을 수 없어요.",
    });
  }

  return getProduct(db, productId);
}

export async function deleteAdminProduct(
  db: Queryable,
  productId: ProductId,
): Promise<void> {
  const result = await db.query(
    `DELETE FROM product WHERE id = $1 RETURNING id`,
    [productId],
  );

  if (result.rows.length === 0) {
    throw new ServiceError({
      status: 404,
      code: "PRODUCT_NOT_FOUND",
      message: "삭제할 상품을 찾을 수 없어요.",
    });
  }
}

export async function toggleAdminProductStatus(
  db: Queryable,
  productId: ProductId,
): Promise<Product> {
  const result = await db.query<{ id: string }>(
    `UPDATE product
     SET sale_status = CASE
       WHEN sale_status = 'ON_SALE' THEN 'SOLD_OUT'
       WHEN stock > 0 THEN 'ON_SALE'
       ELSE 'SOLD_OUT'
     END
     WHERE id = $1
     RETURNING id`,
    [productId],
  );

  if (result.rows.length === 0) {
    throw new ServiceError({
      status: 404,
      code: "PRODUCT_NOT_FOUND",
      message: "상품을 찾을 수 없어요.",
    });
  }

  return getProduct(db, productId);
}
