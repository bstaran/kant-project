import type { ProductQuery } from "@/lib/products/product-service";

export const DIMENSIONS = [
  ["w", "가로"],
  ["d", "깊이"],
  ["h", "높이"],
] as const;

type Dimensions = Pick<ProductQuery, (typeof DIMENSIONS)[number][0]>;

export default function DimensionFields({
  values,
  showUnit = false,
}: {
  values?: Dimensions;
  showUnit?: boolean;
}) {
  return (
    <div className="dimension-fields">
      {DIMENSIONS.map(([name, label]) => (
        <label key={name}>
          {label}
          <span>
            <input
              type="number"
              name={name}
              min={1}
              step="0.1"
              inputMode="decimal"
              defaultValue={values?.[name] ?? ""}
              className="control"
            />
            {showUnit && <span>cm</span>}
          </span>
        </label>
      ))}
    </div>
  );
}
