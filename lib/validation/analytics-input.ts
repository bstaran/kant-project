/**
 * 관리자 통계 조회 기간 해석
 */

// 오늘을 포함한 집계 일수
export const ANALYTICS_PERIODS = [7, 30] as const;

export type AnalyticsDays = (typeof ANALYTICS_PERIODS)[number];

export const DEFAULT_ANALYTICS_DAYS: AnalyticsDays = 7;

/**
 * 통계 화면의 ?days= 해석. 없거나 선택지에 없는 값이면 기본 기간을 씁니다.
 */
export function parseAnalyticsDays(
  value: string | string[] | undefined,
): AnalyticsDays {
  return (
    ANALYTICS_PERIODS.find((days) => String(days) === value) ??
    DEFAULT_ANALYTICS_DAYS
  );
}
