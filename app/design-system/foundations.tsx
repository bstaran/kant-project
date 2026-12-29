"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  RotateCcw,
  ArrowLeftRight,
  Contrast,
  ChevronDown,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  DESIGN_TOKENS,
  FONTS,
  PALETTES,
  RADII,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from "@/lib/design-tokens";

import { contrastRatio } from "./contrast";
import { Choices, useCopyValue } from "./guide-controls";

type Palette = keyof typeof PALETTES;
const PALETTE_NAMES = Object.keys(PALETTES) as Palette[];

export function ColorGuide() {
  const [group, setGroup] = useState<Palette>("브랜드");
  const [format, setFormat] = useState<"HEX" | "CSS">("HEX");
  const { copied, copy } = useCopyValue();

  return (
    <>
      <div className="guide-palette-fmt">
        <Choices
          label="색상 복사 형식"
          options={["HEX", "CSS"] as const}
          selected={format}
          onChange={setFormat}
        />
      </div>
      <Choices
        label="색상 팔레트"
        options={PALETTE_NAMES}
        selected={group}
        onChange={setGroup}
        underline
      />
      <div className="guide-swatches">
        {PALETTES[group].map(([variable, hex, name]) => {
          const value = format === "HEX" ? hex : `var(${variable})`;
          return (
            <button
              key={variable}
              type="button"
              onClick={() => copy(value, value)}
              aria-label={`${name} ${value} 복사`}
            >
              <span
                className="guide-chip"
                style={{ backgroundColor: `var(${variable})` }}
              />
              <strong>{name}</strong>
              <span className="guide-value">
                <code>{value}</code>
                {copied === value ? <Check size={15} /> : <Copy size={14} />}
              </span>
            </button>
          );
        })}
      </div>
      <ColorContrast />
    </>
  );
}

function ColorSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (color: string) => void;
}) {
  return (
    <label className="field">
      {label}
      <select
        className="control"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {PALETTE_NAMES.map((group) => (
          <optgroup key={group} label={group}>
            {PALETTES[group].map(([key, hex, name]) => (
              <option value={key} key={key}>
                {name} ({hex})
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}

function ColorContrast() {
  const [foreground, setForeground] = useState("--surface");
  const [background, setBackground] = useState("--action");
  const { copy } = useCopyValue();
  const ratio = contrastRatio(DESIGN_TOKENS[foreground], DESIGN_TOKENS[background]);
  const passing = ratio >= 4.5;
  const style = { color: `var(${foreground})`, backgroundColor: `var(${background})` };

  return (
    <details className="guide-contrast">
      <summary>
        <Contrast size={18} /> 색상 대비 확인
        <span aria-live="polite">
          <Badge tone={passing ? "success" : "danger"}>
            {ratio.toFixed(2)}:1 {passing ? "본문 AA 충족" : "본문 AA 미달"}
          </Badge>
        </span>
        <ChevronDown size={17} />
      </summary>
      <div>
        <div className="guide-contrast-test" style={style}>
          <strong>방을 꾸미는 즐거움</strong>
          <span>내 방에 딱 맞는 꿀템을 찾아봐요.</span>
        </div>
        <div className="guide-contrast-controls">
          <ColorSelect label="글자색" value={foreground} onChange={setForeground} />
          <ColorSelect label="배경색" value={background} onChange={setBackground} />
          <button
            type="button"
            onClick={() => {
              setBackground(foreground);
              setForeground(background);
            }}
          >
            <ArrowLeftRight size={16} />
            색상 맞바꾸기
          </button>
          <button
            type="button"
            onClick={() =>
              copy(
                `color: ${style.color};\nbackground-color: ${style.backgroundColor};`,
                "색상 조합",
              )
            }
          >
            <Copy size={15} />
            조합 CSS 복사
          </button>
        </div>
      </div>
      <p>
        일반 크기의 글자가 WCAG AA 기준을 충족하려면 배경과의 명암비가 4.5:1 이상이어야
        해요.
      </p>
    </details>
  );
}

const EXAMPLE = "방을 꾸미는 즐거움";

export function TypeGuide() {
  const [phrase, setPhrase] = useState("");
  const { copied, copy } = useCopyValue();
  return (
    <div className="guide-panel guide-type">
      <div className="guide-type-test">
        <input
          value={phrase}
          aria-label="글꼴 미리보기 문구"
          placeholder="원하는 문구를 입력해 보세요"
          onChange={(event) => setPhrase(event.target.value)}
          maxLength={42}
        />
        <button
          type="button"
          aria-label="미리보기 문구 초기화"
          disabled={!phrase}
          onClick={() => setPhrase("")}
        >
          <RotateCcw size={17} />
        </button>
      </div>
      {TYPOGRAPHY.map(([variable, spec, label]) => {
        const value = `font: var(${variable});`;
        const [weight, rest] = [
          spec.split(" ")[0],
          spec.slice(spec.indexOf(" ") + 1).split("/")[0],
        ];
        const sizes = rest.match(/[\d.]+px/g) ?? [];
        return (
          <div className="guide-type-row" key={variable}>
            <div>
              <strong>{label}</strong>
              <small>
                {sizes.join(" ~ ")} / {weight}
              </small>
            </div>
            <span style={{ font: `var(${variable})` }}>
              {phrase || (variable === "--type-price" ? "24,900원" : EXAMPLE)}
            </span>
            <button
              type="button"
              onClick={() => copy(value, label)}
              aria-label={`${label} 글꼴 CSS 복사`}
              title={value}
            >
              {copied === value ? <Check size={17} /> : <Copy size={17} />}
            </button>
          </div>
        );
      })}
      <div className="guide-fonts">
        {FONTS.map(([key, family, label]) => (
          <button type="button" key={key} onClick={() => copy(`var(${key})`, label)}>
            {label} <strong>{family.split(",")[0].replaceAll('"', "")}</strong>
            <Copy size={14} />
          </button>
        ))}
      </div>
    </div>
  );
}

export function LayoutGuide() {
  const { copy } = useCopyValue();
  return (
    <div className="guide-layout">
      <div className="guide-panel guide-spaces">
        <h3>간격</h3>
        {SPACING.map(([key, size, name]) => (
          <button
            key={key}
            type="button"
            title={name}
            onClick={() => copy(`var(${key})`, key)}
          >
            <code>{key}</code>
            <span style={{ width: `var(${key})` }} />
            <small>
              {size}
              <span className="sr-only"> {name} 변수 복사</span>
            </small>
          </button>
        ))}
      </div>
      <div className="guide-panel guide-shapes">
        <h3>모서리</h3>
        <div>
          {RADII.map(([key, size, name]) => (
            <button
              key={key}
              type="button"
              title={key}
              onClick={() => copy(`var(${key})`, key)}
            >
              <span style={{ borderTopLeftRadius: `var(${key})` }} />
              <small>
                {key === "--round-pill" ? "Pill" : size}
                <span className="sr-only"> {name} 모서리 변수 복사</span>
              </small>
            </button>
          ))}
        </div>
        <h3>그림자</h3>
        <div>
          {SHADOWS.map(([key, , name]) => (
            <button
              key={key}
              type="button"
              title={key}
              onClick={() => copy(`var(${key})`, key)}
            >
              <span style={{ boxShadow: `var(${key})` }} />
              <small>
                {name}
                <span className="sr-only"> 그림자 변수 복사</span>
              </small>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
