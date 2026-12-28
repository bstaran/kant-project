import { formatPrice } from "@/lib/format";

interface BudgetGaugeProps {
  totalAmount: number;
  targetBudget: number | null;
}

export function getBudgetPercent(totalAmount: number, targetBudget: number | null): number {
  return targetBudget ? Math.round((totalAmount / targetBudget) * 100) : 0;
}

export default function BudgetGauge({ totalAmount, targetBudget }: BudgetGaugeProps) {
  const percent = getBudgetPercent(totalAmount, targetBudget);
  const balance = targetBudget ? targetBudget - totalAmount : null;
  const over = balance !== null && balance < 0;

  return (
    <div className="budget-meter" data-over={over} aria-live="polite">
      <p className="text-sm">
        <strong className="text-2xl">{formatPrice(totalAmount)}</strong>
        {targetBudget ? ` / ${formatPrice(targetBudget)}` : " 담았어요"}
      </p>
      {balance === null ? (
        <p className="mt-2 text-sm">예산을 저장하면 남은 금액을 알려드려요.</p>
      ) : (
        <>
          <div
            role="progressbar"
            aria-label="예산 사용률"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(100, percent)}
            aria-valuetext={`${percent}%`}
          >
            <span style={{ width: `${Math.min(100, percent)}%` }} />
          </div>
          <p className="flex justify-between gap-3 text-sm font-semibold">
            <span>
              {balance === 0
                ? "예산에 딱 맞아요!"
                : formatPrice(Math.abs(balance)) + (over ? " 초과했어요" : " 남았어요")}
            </span>
            <b>{percent}%</b>
          </p>
        </>
      )}
    </div>
  );
}
