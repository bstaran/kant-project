<form action="/search" method="GET" className="flex items-center gap-2">
  <input
    type="search"
    name="keyword"
    placeholder="상품을 검색해 보세요"
    aria-label="상품 검색"
    required
    className="w-full rounded-md border px-4 py-2"
  />

  <button
    type="submit"
    className="shrink-0 rounded-md bg-neutral-800 px-4 py-2 text-white hover:bg-neutral-700"
  >
    검색
  </button>
</form>;
