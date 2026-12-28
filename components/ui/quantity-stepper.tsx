import { Minus, Plus } from "lucide-react";

import { MAX_ITEM_QUANTITY } from "@/lib/validation/package-input";

type QuantityStepperProps = {
  quantity: number;
  onChange: (quantity: number) => void;
  max?: number;
  name?: string;
  disabled?: boolean;
  compact?: boolean;
};

export default function QuantityStepper({
  quantity,
  onChange,
  max = MAX_ITEM_QUANTITY,
  name,
  disabled,
  compact,
}: QuantityStepperProps) {
  const label = name ? `${name} 수량` : "수량";
  return (
    <div className="quantity" data-compact={compact} role="group" aria-label={label}>
      <button
        type="button"
        aria-label={`${label} 빼기`}
        onClick={() => onChange(quantity - 1)}
        disabled={disabled || quantity <= 1}
      >
        <Minus size={17} />
      </button>
      <span aria-live="polite" aria-atomic="true">
        {quantity}
        <span className="sr-only">개</span>
      </span>
      <button
        type="button"
        aria-label={`${label} 더하기`}
        onClick={() => onChange(quantity + 1)}
        disabled={disabled || quantity >= max}
      >
        <Plus size={17} />
      </button>
    </div>
  );
}
