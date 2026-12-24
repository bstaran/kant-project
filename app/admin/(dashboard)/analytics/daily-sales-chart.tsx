"use client";

/**
 * 일별 주문 수와 매출 막대 차트
 *
 * 건수와 금액은 단위가 달라 한 차트에 겹치지 않고 둘로 나눕니다.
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
import type { DailySales } from "@/types/admin";

const BAR_COLOR = "#257de0";
const LABEL_COLOR = "#4b5563";
// 막대가 이보다 많으면 막대 위 값이 서로 겹칩니다.
const MAX_LABELED_DAYS = 7;

// 좁은 화면에서 막대 위 금액이 겹치지 않도록 "1.2만"처럼 줄여 씁니다.
const compactNumber = new Intl.NumberFormat("ko-KR", {
  notation: "compact",
  maximumFractionDigits: 1,
});

function formatDay(date: string): string {
  const [, month, day] = date.split("-");
  return `${Number(month)}/${Number(day)}`;
}

function formatCount(count: number): string {
  return `${count.toLocaleString("ko-KR")}건`;
}

interface DailyBarChartProps {
  title: string;
  total: string;
  dailySales: DailySales[];
  dataKey: "orderCount" | "salesAmount";
}

function DailyBarChart({
  title,
  total,
  dailySales,
  dataKey,
}: DailyBarChartProps) {
  const isLabeled = dailySales.length <= MAX_LABELED_DAYS;

  return (
    <div className="min-w-0">
      <h3 className="text-sm text-gray-600">{title}</h3>
      <p className="mt-1 text-xl font-bold">{total}</p>
      {/* 같은 값을 아래 표로 읽어 주므로 차트 그림은 스크린 리더에서 숨깁니다. */}
      <div aria-hidden="true" className="mt-3 h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={dailySales}
            margin={{ top: 20, right: 0, bottom: 0, left: 0 }}
            accessibilityLayer={false}
          >
            <XAxis
              dataKey="date"
              tickFormatter={formatDay}
              tickLine={false}
              axisLine={{ stroke: "#d1d5db" }}
              tick={{ fill: LABEL_COLOR, fontSize: 12 }}
              interval={isLabeled ? 0 : "equidistantPreserveStart"}
              minTickGap={12}
            />
            {/* 막대 위 값을 생략할 때는 세로축 눈금으로 크기를 읽게 합니다. */}
            <YAxis
              hide={isLabeled}
              domain={[0, isLabeled ? "dataMax" : "auto"]}
              allowDecimals={false}
              width={48}
              tickFormatter={(value) => compactNumber.format(Number(value))}
              tickLine={false}
              axisLine={false}
              tick={{ fill: LABEL_COLOR, fontSize: 12 }}
            />
            <Bar
              dataKey={dataKey}
              fill={BAR_COLOR}
              radius={[4, 4, 0, 0]}
              maxBarSize={32}
              isAnimationActive={false}
            >
              {isLabeled && (
                <LabelList
                  dataKey={dataKey}
                  position="top"
                  fill={LABEL_COLOR}
                  fontSize={12}
                  formatter={(value) => compactNumber.format(Number(value))}
                />
              )}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default function DailySalesChart({
  dailySales,
}: {
  dailySales: DailySales[];
}) {
  const totalCount = dailySales.reduce((sum, day) => sum + day.orderCount, 0);
  const totalAmount = dailySales.reduce((sum, day) => sum + day.salesAmount, 0);

  return (
    <div className="relative">
      <div className="grid gap-8 lg:grid-cols-2">
        <DailyBarChart
          title="주문 수 (건)"
          total={formatCount(totalCount)}
          dailySales={dailySales}
          dataKey="orderCount"
        />
        <DailyBarChart
          title="매출 (원)"
          total={formatPrice(totalAmount)}
          dailySales={dailySales}
          dataKey="salesAmount"
        />
      </div>
      <table className="sr-only">
        <caption>일별 주문 수와 매출</caption>
        <thead>
          <tr>
            <th scope="col">날짜</th>
            <th scope="col">주문 수</th>
            <th scope="col">매출</th>
          </tr>
        </thead>
        <tbody>
          {dailySales.map(({ date, orderCount, salesAmount }) => (
            <tr key={date}>
              <th scope="row">{date}</th>
              <td>{formatCount(orderCount)}</td>
              <td>{formatPrice(salesAmount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
