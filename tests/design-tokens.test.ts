import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { contrastRatio } from "@/app/design-system/contrast";
import { DESIGN_TOKENS, PALETTES, TOKEN_LIST } from "@/lib/design-tokens";

describe("방긋 디자인 토큰", () => {
  it("CSS 변수 이름이 겹치지 않고 모든 참조가 등록되어 있다", () => {
    expect(Object.keys(DESIGN_TOKENS)).toHaveLength(TOKEN_LIST.length);
    for (const [key, value] of TOKEN_LIST) {
      expect(key).toMatch(/^--[a-z][a-z0-9-]*$/);
      expect(value).not.toBe("");
      for (const [, ref] of value.matchAll(/var\((--[\w-]+)\)/g)) {
        expect(DESIGN_TOKENS, key).toHaveProperty(ref);
      }
    }
  });

  it("모든 팔레트에 HEX로 복사할 수 있는 불투명한 색상을 쓴다", () => {
    for (const [, color] of Object.values(PALETTES).flat()) {
      expect(color).toMatch(/^#[A-F0-9]{6}$/i);
    }
  });

  it("같은 색, 흰색과 검은색의 명암비를 구분하고 두 색의 순서에 영향을 받지 않는다", () => {
    expect(contrastRatio("#ffffff", "#ffffff")).toBe(1);
    expect(contrastRatio("#000000", "#ffffff")).toBe(21);
    expect(contrastRatio("#ffffff", "#777777")).toBeCloseTo(4.478, 3);
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.478, 3);
  });

  it.each([
    ["--ink", "--surface"],
    ["--muted", "--canvas"],
    ["--subtle", "--surface"],
    ["--subtle", "--soft"],
    ["--selection-ink", "--selection"],
    ["--surface", "--action"],
    ["--surface", "--action-hover"],
    ["--surface", "--danger"],
    ["--success", "--success-bg"],
    ["--info", "--info-bg"],
    ["--warning", "--warning-bg"],
    ["--danger", "--danger-bg"],
    ["--neutral", "--neutral-bg"],
  ])("%s 글자와 %s 배경의 명암비가 4.5 이상이다", (text, background) => {
    expect(
      contrastRatio(DESIGN_TOKENS[text], DESIGN_TOKENS[background]),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["--surface", "--canvas", "--soft", "--warm"])(
    "입력창 테두리와 %s 배경의 명암비가 3 이상이다",
    (background) => {
      expect(
        contrastRatio(DESIGN_TOKENS["--border-input"], DESIGN_TOKENS[background]),
      ).toBeGreaterThanOrEqual(3);
    },
  );

  it("검색창 입력 예시와 배경의 명암비가 4.5 이상이다", () => {
    const css = readFileSync("app/globals.css", "utf8");
    const background = css.match(/\.search-bar \{[^}]*background: (#[a-f0-9]{6});/i)?.[1];
    expect(css).toMatch(/::placeholder \{\s*color: var\(--subtle\);/);
    expect(background).toBeDefined();
    expect(contrastRatio(DESIGN_TOKENS["--subtle"], background!)).toBeGreaterThanOrEqual(4.5);
  });
});
