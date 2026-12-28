"use client";

import { CircleCheck, CircleAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/components/common/use-visible-video";
import ProductPhoto from "@/components/products/product-photo";

import { axes, checkShelf, type Dimensions } from "./dimensions";
import Drawing, { angles, type Angle } from "./drawing";

const views = ["사진", "입체", "정면", "위"] as const;
type View = (typeof views)[number];

export function ProductGallery({
  size,
  src,
  name,
}: {
  size: Dimensions;
  src: string | null;
  name: string;
}) {
  const [view, setView] = useState<View>(src ? "사진" : "입체");
  const [angle, setAngle] = useState<Angle>(angles.입체);
  const reduced = useReducedMotion();
  const frame = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    },
    [],
  );
  function change(next: View) {
    if (view === next) return;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    setView(next);
    if (next === "사진") return;
    const target = angles[next];
    if (view === "사진" || reduced) {
      setAngle(target);
      return;
    }
    let start: number | undefined;
    function tick(now: number) {
      start ??= now;
      const t = Math.min(1, Math.max(0, (now - start) / 420));
      const mix = (1 - Math.cos(t * Math.PI)) / 2;
      setAngle([
        angle[0] + (target[0] - angle[0]) * mix,
        angle[1] + (target[1] - angle[1]) * mix,
      ]);
      if (t < 1) frame.current = requestAnimationFrame(tick);
    }
    frame.current = requestAnimationFrame(tick);
  }
  return (
    <div className="product-gallery">
      {view === "사진" ? (
        <ProductPhoto name={name} src={src} zoomable />
      ) : (
        <div
          className="drawing-stage"
          role="img"
          aria-label={`${view} 크기 모형, 가로 ${size.width}, 깊이 ${size.depth}, 높이 ${size.height}cm`}
        >
          <Drawing size={size} angle={angle} />
          <span>크기 모형 (cm)</span>
          <small>컵라면 높이 약 11cm</small>
        </div>
      )}
      <div className="view-picks" role="group" aria-label="상품 보기">
        {views.map((option) => (
          <button
            type="button"
            key={option}
            aria-pressed={option === view}
            onClick={() => change(option)}
            disabled={!src && option === "사진"}
          >
            {option === "사진" ? (
              <span aria-hidden="true">
                <ProductPhoto name="" src={src} />
              </span>
            ) : (
              <Drawing mini size={size} angle={angles[option]} />
            )}
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ShelfCheck({ size }: { size: Dimensions }) {
  const [fields, setFields] = useState({ width: "80", depth: "40", height: "35" });
  const shelf = {
    width: Number(fields.width),
    depth: Number(fields.depth),
    height: Number(fields.height),
  };
  const valid = axes.every(
    ([key]) =>
      shelf[key] >= 0.1 && shelf[key] <= 99999.9 && Number.isInteger(shelf[key] * 10),
  );
  const result = valid ? checkShelf(size, shelf) : null;
  const over = !!result?.shortages.length;
  return (
    <section className="shelf" aria-labelledby="shelf-title">
      <h2 id="shelf-title">내 선반에 들어갈까?</h2>
      <div className="shelf-body">
        <Drawing
          size={size}
          angle={angles.입체}
          mini
          shelf={valid ? shelf : undefined}
          over={over}
        />
        <div>
          <div className="dimension-fields">
            {axes.map(([key, label]) => (
              <label key={key}>
                {label}
                <span>
                  <input
                    type="number"
                    className="control"
                    min="0.1"
                    step="0.1"
                    max="99999.9"
                    inputMode="decimal"
                    value={fields[key]}
                    onChange={(e) => setFields({ ...fields, [key]: e.target.value })}
                  />
                  <span>cm</span>
                </span>
              </label>
            ))}
          </div>
          <div className="shelf-result" role="status" data-over={!result || over}>
            {!result ? (
              "치수를 0.1~99,999.9cm 범위에서 소수 첫째 자리까지 입력해 주세요."
            ) : over ? (
              <>
                <strong>
                  <CircleAlert size={17} />안 들어가요
                </strong>
                {result.shortages.join(", ")} 부족해요.
              </>
            ) : (
              <>
                <strong>
                  <CircleCheck size={17} />
                  들어가요
                </strong>
                가로로 나란히 {result.count}개까지 놓을 수 있어요.
              </>
            )}
          </div>
        </div>
      </div>
      <p>점선은 선반 안쪽 공간이에요. 상품을 돌리거나 쌓지 않고 계산해요.</p>
    </section>
  );
}
