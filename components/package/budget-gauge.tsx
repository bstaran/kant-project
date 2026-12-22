/**
 * 목표 예산 게이지 막대
 *
 * 합계 / 예산 비율을 퍼센트로 보여 주고, 합계가 예산을 넘으면 빨간색 경고로 바뀝니다.
 * 예산을 설정하지 않았으면 "예산 미설정"으로 표시합니다.
 */
import { formatPrice } from "@/lib/format";

interface BudgetGaugeProps {
  totalAmount: number;
  targetBudget: number | null;
}

/**
 * 합계가 예산의 몇 % 인지 계산 (예산이 없거나 0이면 0%). 막대 길이는 100% 에서 멈추지만 숫자는 120% 처럼 그대로 보여 줍니다.
 */
export function getBudgetPercent(totalAmount: number, targetBudget: number | null): number {
  if (!targetBudget) {
    return 0;
  }

  return Math.round((totalAmount / targetBudget) * 100);
}

export default function BudgetGauge({ totalAmount, targetBudget }: BudgetGaugeProps) {
  const percent = getBudgetPercent(totalAmount, targetBudget);
  const isOverBudget = targetBudget !== null && totalAmount > targetBudget;

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between text-sm">
        <span>예산 게이지</span>
        <span className={isOverBudget ? "font-semibold text-red-600" : undefined}>
          {targetBudget === null
            ? `합계 ${formatPrice(totalAmount)} / 예산 미설정`
            : `합계 ${formatPrice(totalAmount)} / 예산 ${formatPrice(targetBudget)} (${percent}%)`}
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(percent, 100)}
        className="mt-2 h-3 overflow-hidden rounded-full border border-gray-300 bg-gray-100"
      >
        <div
          className={`h-full transition-all ${isOverBudget ? "bg-red-500" : "bg-gray-600"}`}
          style={{ width: `${Math.min(percent, 100)}%` }}
        />
      </div>

      <p className="mt-1 text-xs text-gray-500">
        {isOverBudget
          ? `예산보다 ${formatPrice(totalAmount - (targetBudget ?? 0))} 많아요.`
          : "합계가 예산을 넘으면 막대가 경고 색으로 바뀌어요."}
      </p>
    </div>
  );
}
