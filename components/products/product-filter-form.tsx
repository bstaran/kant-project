"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

import Button from "@/components/ui/button";
import { PRODUCT_SORT_LABELS } from "@/lib/validation/product-input";

import type { ProductQuery } from "@/lib/products/product-service";
import type { ProductSort } from "@/types/product";

import DimensionFields from "./dimension-fields";
import SizeGuide from "./size-guide";

interface ProductFilterFormProps {
  filter: ProductQuery;
}

const SORT_OPTIONS = Object.entries(PRODUCT_SORT_LABELS) as [ProductSort, string][];

export default function ProductFilterForm({ filter }: ProductFilterFormProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="filter-box">
      <button
        className="filter-toggle"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        aria-controls="filters"
      >
        <SlidersHorizontal size={18} /> 필터와 정렬{" "}
        <ChevronDown size={18} className="ml-auto" />
      </button>
      <form
        action="/products"
        id="filters"
        className="grid gap-5"
        data-expanded={expanded}
      >
        <div className="hidden items-center justify-between md:flex">
          <strong className="flex items-center gap-2 text-lg">
            <SlidersHorizontal size={18} /> 필터
          </strong>
          <Link href="/products" className="action action-outline action-sm">
            초기화
          </Link>
        </div>
        {/* 필터를 적용할 때 현재 검색어와 카테고리도 유지합니다. */}
        {filter.q && <input type="hidden" name="q" value={filter.q} />}

        {filter.category && <input type="hidden" name="category" value={filter.category} />}

        <label className="field">
          브랜드
          <select name="brand" defaultValue={filter.brand ?? ""} className="control">
            <option value="">전체</option>
            <option value="다이소">다이소</option>
            <option value="이케아">이케아</option>
          </select>
        </label>

        <fieldset>
          <legend>내 공간 크기 (cm)</legend>
          <SizeGuide />
          <DimensionFields values={filter} />
          <p className="field-hint mt-2">입력한 크기 이하의 상품만 보여 드려요.</p>
        </fieldset>

        <label className="field">
          정렬
          <select name="sort" defaultValue={filter.sort} className="control">
            {SORT_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <div className="grid gap-2">
          <Button type="submit">필터 적용</Button>
          <div className="grid md:hidden">
            <Link href="/products" className="action action-outline">
              초기화
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
}
