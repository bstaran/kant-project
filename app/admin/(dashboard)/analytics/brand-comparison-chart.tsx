"use client";

/**
 * 브랜드별 평균 가격과 평균 평점 막대 차트
 *
 * 원과 점은 단위가 달라 한 차트에 겹치지 않고 둘로 나눕니다.
 */
import {
  Bar,
  BarChart,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

import { formatPrice } from "@/lib/format";
import type { BrandComparison } from "@/types/admin";

const BAR_COLOR = "#257de0";
const LABEL_COLOR = "#4b5563";
const MAX_RATING = 5;

function formatAveragePrice(averagePrice: number | null): string {
  return averagePrice === null ? "상품 없음" : formatPrice(averagePrice);
}

function formatAverageRating(averageRating: number | null): string {
  return averageRating === null ? "평점 없음" : `${averageRating.toFixed(2)}점`;
}

interface BrandBarChartProps {
  title: string;
  bars: { brand: BrandComparison["brand"]; value: number; label: string }[];
  maxValue: number | "dataMax";
}

function BrandBarChart({ title, bars, maxValue }: BrandBarChartProps) {
  return (
    <div className="min-w-0">
      <h3 className="text-sm text-gray-600">{title}</h3>
      {/* 같은 값을 아래 표로 읽어 주므로 차트 그림은 스크린 리더에서 숨깁니다. */}
      <div aria-hidden="true" className="mt-3 h-32">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={bars}
            layout="vertical"
            // 막대 끝에 붙는 값이 잘리지 않도록 오른쪽을 비워 둡니다.
            margin={{ top: 0, right: 80, bottom: 0, left: 0 }}
            accessibilityLayer={false}
          >
            <XAxis type="number" hide domain={[0, maxValue]} />
            <YAxis
              type="category"
              dataKey="brand"
              width={56}
              tickLine={false}
              axisLine={{ stroke: "#d1d5db" }}
              tick={{ fill: LABEL_COLOR, fontSize: 14 }}
            />
            <Bar
              dataKey="value"
              fill={BAR_COLOR}
              radius={[0, 4, 4, 0]}
              maxBarSize={24}
              isAnimationActive={false}
            >
              <LabelList
                dataKey="label"
                position="right"
                fill={LABEL_COLOR}
                fontSize={14}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default function BrandComparisonChart({
  brandComparisons,
}: {
  brandComparisons: BrandComparison[];
}) {
  // 값이 없는 브랜드는 길이 0인 막대로 두고, 0과 헷갈리지 않게 글자로 구분합니다.
  const priceBars = brandComparisons.map(({ brand, averagePrice }) => ({
    brand,
    value: averagePrice ?? 0,
    label: formatAveragePrice(averagePrice),
  }));
  const ratingBars = brandComparisons.map(({ brand, averageRating }) => ({
    brand,
    value: averageRating ?? 0,
    label: formatAverageRating(averageRating),
  }));

  return (
    <div className="relative">
      <div className="grid gap-8 lg:grid-cols-2">
        <BrandBarChart
          title="평균 가격 (원)"
          bars={priceBars}
          maxValue="dataMax"
        />
        <BrandBarChart
          title={`평균 평점 (${MAX_RATING}점 만점)`}
          bars={ratingBars}
          maxValue={MAX_RATING}
        />
      </div>
      <table className="sr-only">
        <caption>브랜드별 평균 가격과 평점</caption>
        <thead>
          <tr>
            <th scope="col">브랜드</th>
            <th scope="col">평균 가격</th>
            <th scope="col">평균 평점</th>
          </tr>
        </thead>
        <tbody>
          {brandComparisons.map(({ brand, averagePrice, averageRating }) => (
            <tr key={brand}>
              <th scope="row">{brand}</th>
              <td>{formatAveragePrice(averagePrice)}</td>
              <td>{formatAverageRating(averageRating)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
