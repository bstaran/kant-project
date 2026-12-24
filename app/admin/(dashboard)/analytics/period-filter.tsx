/**
 * 통계 조회 기간 선택 (최근 7일 / 30일): ?days=
 */
import Link from "next/link";

import {
  ANALYTICS_PERIODS,
  DEFAULT_ANALYTICS_DAYS,
} from "@/lib/validation/analytics-input";
import type { AnalyticsDays } from "@/lib/validation/analytics-input";

function createPeriodHref(days: AnalyticsDays): string {
  return days === DEFAULT_ANALYTICS_DAYS
    ? "/admin/analytics"
    : `/admin/analytics?days=${days}`;
}

interface PeriodFilterProps {
  // 주소를 아직 읽지 못한 로딩 중에는 null 이며 아무것도 선택하지 않습니다.
  selectedDays: AnalyticsDays | null;
}

export default function PeriodFilter({ selectedDays }: PeriodFilterProps) {
  return (
    <nav className="flex gap-2" aria-label="조회 기간 선택">
      {ANALYTICS_PERIODS.map((days) => (
        <Link
          key={days}
          href={createPeriodHref(days)}
          aria-current={selectedDays === days ? "page" : undefined}
          className={`rounded border px-4 py-1.5 text-sm ${
            selectedDays === days
              ? "border-gray-800 bg-gray-800 text-white"
              : "border-gray-300"
          }`}
        >
          최근 {days}일
        </Link>
      ))}
    </nav>
  );
}
