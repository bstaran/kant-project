import Link from "next/link";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  pathname: string;
  query?: Record<string, string>;
}

export default function Pagination({
  currentPage,
  totalPages,
  pathname,
  query = {},
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  function createPageUrl(page: number) {
    const params = new URLSearchParams(query);

    params.set("page", String(page));

    return `${pathname}?${params.toString()}`;
  }

  const baseClass = "rounded border px-4 py-2 text-sm";

  return (
    <nav
      aria-label="페이지 이동"
      className="mt-8 flex flex-wrap justify-center gap-2"
    >
      {currentPage > 1 ? (
        <Link href={createPageUrl(currentPage - 1)} className={baseClass}>
          이전
        </Link>
      ) : (
        <span aria-disabled="true" className={`${baseClass} text-gray-400`}>
          이전
        </span>
      )}

      {Array.from({ length: totalPages }, (_, index) => index + 1).map(
        (page) => (
          <Link
            key={page}
            href={createPageUrl(page)}
            aria-current={currentPage === page ? "page" : undefined}
            className={`${baseClass} ${
              currentPage === page
                ? "bg-neutral-800 text-white"
                : "hover:bg-gray-100"
            }`}
          >
            {page}
          </Link>
        ),
      )}

      {currentPage < totalPages ? (
        <Link href={createPageUrl(currentPage + 1)} className={baseClass}>
          다음
        </Link>
      ) : (
        <span aria-disabled="true" className={`${baseClass} text-gray-400`}>
          다음
        </span>
      )}
    </nav>
  );
}
