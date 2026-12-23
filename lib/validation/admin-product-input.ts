import { ServiceError } from "@/lib/service-error";

import type {
  CreateProductRequest,
  Product,
  UpdateProductRequest,
} from "@/types/product";

function invalidInput(message: string): never {
  throw new ServiceError({
    status: 400,
    code: "INVALID_PRODUCT_INPUT",
    message,
  });
}

function readText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function readRequiredText(
  formData: FormData,
  key: string,
  label: string,
  maxLength: number,
): string {
  const value = readText(formData, key);

  if (!value || value.length > maxLength) {
    invalidInput(`${label}은(는) 1~${maxLength}자로 입력해 주세요.`);
  }

  return value;
}

function readNumber(
  formData: FormData,
  key: string,
  label: string,
  min: number,
  max: number,
  integer = false,
): number {
  const text = readText(formData, key);
  const value = Number(text);

  if (
    !text ||
    !Number.isFinite(value) ||
    value < min ||
    value > max ||
    (integer && !Number.isInteger(value))
  ) {
    invalidInput(`${label}의 입력값을 확인해 주세요.`);
  }

  return value;
}

function readOptionalNumber(
  formData: FormData,
  key: string,
  label: string,
  min: number,
  max: number,
): number | null {
  if (!readText(formData, key)) {
    return null;
  }

  const value = readNumber(formData, key, label, min, max);

  if (Math.abs(value * 10 - Math.round(value * 10)) > 1e-8) {
    invalidInput(`${label}은 소수점 첫째 자리까지 입력해 주세요.`);
  }

  return value;
}

function readOptionalUrl(
  formData: FormData,
  key: string,
  label: string,
): string | null {
  const value = readText(formData, key);

  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);

    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password
    ) {
      invalidInput(`${label}은 올바른 HTTP URL이어야 해요.`);
    }

    return url.toString();
  } catch {
    return invalidInput(`${label}을 확인해 주세요.`);
  }
}

export function parseCreateProductInput(
  formData: FormData,
): CreateProductRequest {
  const name = readRequiredText(formData, "name", "상품명", 200);

  const productCode = readRequiredText(formData, "productCode", "품번", 40);

  if (!/^[a-zA-Z0-9._-]+$/.test(productCode)) {
    invalidInput("품번은 영문, 숫자, 점, 하이픈, 밑줄만 사용할 수 있어요.");
  }

  const brand = readText(formData, "brand");

  if (brand !== "다이소" && brand !== "이케아") {
    invalidInput("브랜드를 선택해 주세요.");
  }

  const category = readText(formData, "category");

  if (
    category !== "수납함" &&
    category !== "주방 정리용품" &&
    category !== "조명"
  ) {
    invalidInput("카테고리를 선택해 주세요.");
  }

  const price = readNumber(formData, "price", "가격", 0, 2147483647, true);

  const stock = readNumber(formData, "stock", "재고", 0, 2147483647, true);

  const status = readText(formData, "status");

  if (status !== "ON_SALE" && status !== "SOLD_OUT") {
    invalidInput("판매 상태를 확인해 주세요.");
  }

  const tags = [
    ...new Set(
      readText(formData, "tags")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    ),
  ];

  if (tags.length > 20 || tags.some((tag) => tag.length > 50)) {
    invalidInput("태그는 최대 20개, 개당 50자까지 입력할 수 있어요.");
  }

  const description = readText(formData, "description");

  if (description.length > 5000) {
    invalidInput("상품 설명은 5,000자 이하로 입력해 주세요.");
  }

  const brandPrefix = brand === "다이소" ? "daiso" : "ikea";

  return {
    id: `${brandPrefix}:${productCode}`,
    name,
    productCode,
    brand,
    category,
    price,
    stock,
    status: stock === 0 ? "SOLD_OUT" : status,

    rating: readOptionalNumber(formData, "rating", "평점", 0, 5),

    width: readOptionalNumber(formData, "width", "가로", 0.1, 99999.9),

    depth: readOptionalNumber(formData, "depth", "깊이", 0.1, 99999.9),

    height: readOptionalNumber(formData, "height", "높이", 0.1, 99999.9),

    imageUrl: readOptionalUrl(formData, "imageUrl", "이미지 URL"),

    sourceUrl: readOptionalUrl(formData, "sourceUrl", "원본 상품 URL"),

    tags,
    description: description || null,
  };
}

export function parseUpdateProductInput(
  formData: FormData,
  product: Product,
): UpdateProductRequest {
  const input = new FormData();

  formData.forEach((value, key) => {
    input.append(key, value);
  });

  input.set("brand", product.brand);
  input.set("productCode", product.productCode);

  const parsed = parseCreateProductInput(input);

  return {
    name: parsed.name,
    category: parsed.category,
    price: parsed.price,
    rating: parsed.rating,
    width: parsed.width,
    depth: parsed.depth,
    height: parsed.height,
    stock: parsed.stock,
    status: parsed.status,
    imageUrl: parsed.imageUrl,
    sourceUrl: parsed.sourceUrl,
    description: parsed.description,
    tags: parsed.tags,
  };
}
