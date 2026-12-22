"use client";

/**
 * 공통 헤더의 "장바구니 (3)" 개수 배지
 *
 * - 처음 화면에 나타날 때 GET /api/package 로 담긴 상품 종류 수(items.length)를 가져옵니다.
 * - 패키지가 바뀌었다는 이벤트(package:changed)를 받으면 다시 가져옵니다.
 * - 0개이거나 로그인하지 않았으면 배지를 숨깁니다.
 */
import { useEffect, useState } from "react";

import { requestJson } from "@/lib/api-client";

import type { ShoppingPackage } from "@/types/package";

import { PACKAGE_CHANGED_EVENT } from "./package-events";

export default function PackageCountBadge() {
  const [itemCount, setItemCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function loadCount() {
      try {
        const shoppingPackage = await requestJson<ShoppingPackage>("/api/package");
        if (isActive) {
          setItemCount(shoppingPackage.items.length);
        }
      } catch {
        // NOTE: 비로그인 등으로 불러오지 못하면 배지를 숨깁니다.
        if (isActive) {
          setItemCount(0);
        }
      }
    }

    loadCount();
    window.addEventListener(PACKAGE_CHANGED_EVENT, loadCount);

    return () => {
      isActive = false;
      window.removeEventListener(PACKAGE_CHANGED_EVENT, loadCount);
    };
  }, []);

  if (itemCount === 0) {
    return null;
  }

  return (
    <span
      aria-label={`패키지에 담긴 상품 ${itemCount}개`}
      className="ml-1 inline-flex min-w-5 items-center justify-center rounded-full bg-gray-800 px-1.5 text-xs text-white"
    >
      {itemCount > 99 ? "99+" : itemCount}
    </span>
  );
}
