"use client";

/**
 * 카테고리별 금액 비율 차트 (판매 비율은 도넛, 패키지 예산 배분은 파이)
 *
 * 색만으로 구분하지 않도록 이름, 비율, 금액을 옆 목록에 함께 표시합니다.
 */
import { Pie, PieChart, ResponsiveContainer } from "recharts";

import { formatPrice } from "@/lib/format";
import type { CategorySales } from "@/types/admin";

// 판매가 없는 카테고리가 빠져도 나머지 색이 바뀌지 않도록 카테고리마다 고정합니다.
const CATEGORY_COLORS: Record<CategorySales["category"], string> = {
  수납함: "#257de0",
  "주방 정리용품": "#f47230",
  조명: "#00b894",
  기타: "#9ca3af",
};

interface CategoryShareChartProps {
  shares: {
    category: CategorySales["category"];
    amount: number;
    percentage: number;
  }[];
  variant: "donut" | "pie";
}

export default function CategoryShareChart({
  shares,
  variant,
}: CategoryShareChartProps) {
  const slices = shares.map((item) => ({
    ...item,
    fill: CATEGORY_COLORS[item.category],
  }));

  return (
    <div className="grid items-center gap-6 sm:grid-cols-2">
      {/* 같은 값이 옆 목록에 있으므로 차트 그림은 스크린 리더에서 숨깁니다. */}
      <div aria-hidden="true" className="h-64 min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart accessibilityLayer={false}>
            <Pie
              data={slices}
              dataKey="amount"
              nameKey="category"
              innerRadius={variant === "donut" ? "60%" : 0}
              outerRadius="95%"
              startAngle={90}
              endAngle={-270}
              stroke="#ffffff"
              // 한 카테고리만 있으면 흰 경계선이 차트를 자른 것처럼 보입니다.
              strokeWidth={slices.length > 1 ? 2 : 0}
              isAnimationActive={false}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="divide-y divide-gray-200">
        {slices.map(({ category, percentage, amount, fill }) => (
          <li key={category} className="flex items-center gap-3 py-3 text-sm">
            <span
              aria-hidden="true"
              className="h-3 w-3 shrink-0 rounded-sm"
              style={{ backgroundColor: fill }}
            />
            <span className="flex-1">{category}</span>
            <span className="font-bold">{percentage.toFixed(1)}%</span>
            <span className="min-w-24 text-right text-gray-600">
              {formatPrice(amount)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
