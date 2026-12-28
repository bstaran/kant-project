import Link from "next/link";

import { buildProductQuery } from "@/lib/products/build-product-query";

import type { SearchParamsInput } from "@/lib/validation/product-input";

interface PaginationProps {
  basePath: string;
  searchParams: SearchParamsInput;
  page: number;
  limit: number;
  totalCount: number;
  // 이동한 뒤 보여 줄 영역의 id (목록이 화면 아래쪽에 있을 때)
  hash?: string;
}

// 화면에 한 번에 보여 줄 페이지 번호 개수
const VISIBLE_PAGE_COUNT = 5;

/**
 * 이전 / 1 2 3 / 다음 페이지 링크 (와이어프레임 상품 목록 하단)
 * 필터·정렬 조건은 그대로 두고 page 값만 바꾼 주소로 이동합니다.
 */
export default function Pagination({
  basePath,
  searchParams,
  page,
  limit,
  totalCount,
  hash,
}: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(totalCount / limit));

  if (pageCount <= 1) {
    return null;
  }

  // 현재 페이지가 가운데 오도록 보여 줄 번호 범위를 정합니다.
  const firstPage = Math.max(
    1,
    Math.min(page - Math.floor(VISIBLE_PAGE_COUNT / 2), pageCount - VISIBLE_PAGE_COUNT + 1),
  );
  const pageNumbers = Array.from(
    { length: Math.min(VISIBLE_PAGE_COUNT, pageCount) },
    (_, index) => firstPage + index,
  );

  function createHref(targetPage: number): string {
    const query = buildProductQuery(searchParams, { page: targetPage });
    return `${basePath}${query}${hash ? `#${hash}` : ""}`;
  }

  return (
    <nav aria-label="페이지 이동" className="mt-8 flex items-center justify-center gap-2 text-sm">
      {page > 1 ? (
        <Link href={createHref(page - 1)} className="px-2 py-1">
          이전
        </Link>
      ) : (
        <span className="px-2 py-1 text-gray-500">이전</span>
      )}

      {pageNumbers.map((pageNumber) => (
        <Link
          key={pageNumber}
          href={createHref(pageNumber)}
          aria-current={pageNumber === page ? "page" : undefined}
          className={`rounded px-3 py-1 ${
            pageNumber === page ? "bg-gray-800 text-white" : "border border-gray-300"
          }`}
        >
          {pageNumber}
        </Link>
      ))}

      {page < pageCount ? (
        <Link href={createHref(page + 1)} className="px-2 py-1">
          다음
        </Link>
      ) : (
        <span className="px-2 py-1 text-gray-500">다음</span>
      )}
    </nav>
  );
}
