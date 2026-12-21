interface DimensionFilterProps {
  width?: number;
  depth?: number;
  height?: number;
}

export default function DimensionFilter({
  width,
  depth,
  height,
}: DimensionFilterProps) {
  return (
    <fieldset className="space-y-3">
      <legend className="mb-3 font-bold">치수 필터 · 내 선반 크기</legend>

      <div>
        <label htmlFor="width" className="mb-1 block text-sm">
          가로 (cm)
        </label>
        <input
          id="width"
          name="width"
          type="number"
          min="0.1"
          step="any"
          defaultValue={width}
          placeholder="가로 입력"
          className="w-full rounded border p-3"
        />
      </div>

      <div>
        <label htmlFor="depth" className="mb-1 block text-sm">
          깊이 (cm)
        </label>
        <input
          id="depth"
          name="depth"
          type="number"
          min="0.1"
          step="any"
          defaultValue={depth}
          placeholder="깊이 입력"
          className="w-full rounded border p-3"
        />
      </div>

      <div>
        <label htmlFor="height" className="mb-1 block text-sm">
          높이 (cm)
        </label>
        <input
          id="height"
          name="height"
          type="number"
          min="0.1"
          step="any"
          defaultValue={height}
          placeholder="높이 입력"
          className="w-full rounded border p-3"
        />
      </div>

      <p className="text-xs leading-relaxed text-gray-500">
        입력한 치수 조건을 모두 충족하는 상품만 보여드려요.
      </p>
    </fieldset>
  );
}
