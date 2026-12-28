// 화면, 가이드, 내려받는 파일에서 같은 CSS 변수와 값을 사용합니다.
type Token = readonly [variable: `--${string}`, value: string, name: string];

export const PALETTES = {
  브랜드: [
    ["--accent", "#FF602E", "방긋 오렌지"],
    ["--action", "#D53F0D", "버튼 오렌지"],
    ["--sun", "#FFBE28", "햇살 옐로"],
    ["--warm", "#FFF5E9", "밀크 크림"],
    ["--ink", "#2E2622", "코코아"],
  ],
  기본: [
    ["--surface", "#FFFFFF", "기본 표면"],
    ["--canvas", "#FAF8F6", "보조 배경"],
    ["--soft", "#F8F6F4", "컨트롤 배경"],
    ["--line", "#EBE7E3", "구분선"],
    ["--border", "#D9D2CB", "기본 테두리"],
    ["--border-input", "#92857B", "입력 테두리"],
    ["--muted", "#695F58", "보조 텍스트"],
    ["--subtle", "#756A62", "설명 텍스트"],
    ["--ink-soft", "#403732", "보조 제목"],
    ["--action-hover", "#BD360C", "버튼 호버"],
    ["--selection", "#FFF0E5", "선택 배경"],
    ["--selection-ink", "#AE380F", "선택 텍스트"],
    ["--focus", "#BF4314", "키보드 포커스"],
  ],
  상태: [
    ["--success", "#176749", "완료"],
    ["--info", "#245899", "안내"],
    ["--warning", "#884D08", "확인"],
    ["--danger", "#B42318", "오류"],
    ["--neutral", "#5D554E", "중립"],
    ["--success-bg", "#E2F6EB", "완료 배경"],
    ["--info-bg", "#E8F2FF", "안내 배경"],
    ["--warning-bg", "#FFF2CC", "확인 배경"],
    ["--danger-bg", "#FFECE9", "오류 배경"],
    ["--neutral-bg", "#F1EFED", "중립 배경"],
  ],
} as const satisfies Record<string, readonly Token[]>;

export const FONTS = [
  ["--display", '"Jua", sans-serif', "배너 글꼴"],
  ["--body", '"Pretendard Variable", "Apple SD Gothic Neo", sans-serif', "본문 글꼴"],
] as const satisfies readonly Token[];

export const TYPOGRAPHY = [
  ["--type-display", "400 clamp(36px, 5.25vw, 69px)/1.11 var(--display)", "배너"],
  ["--type-title", "820 clamp(26px, 3vw, 32px)/1.3 var(--body)", "페이지 제목"],
  ["--type-section", "800 clamp(22px, 2.3vw, 28px)/1.35 var(--body)", "섹션 제목"],
  ["--type-price", "780 20px/1.35 var(--body)", "상품 가격"],
  ["--type-body", "450 16px/1.55 var(--body)", "본문"],
  ["--type-label", "650 14px/1.45 var(--body)", "입력 항목"],
  ["--type-caption", "500 12px/1.5 var(--body)", "보조 설명"],
] as const satisfies readonly Token[];

export const SPACING = [
  ["--space-1", "4px", "아이콘과 글자"],
  ["--space-2", "8px", "항목 사이"],
  ["--space-3", "12px", "작은 안쪽 여백"],
  ["--space-4", "16px", "입력 항목 사이"],
  ["--space-5", "20px", "카드 사이"],
  ["--space-6", "24px", "카드 안쪽"],
  ["--space-8", "32px", "콘텐츠 사이"],
  ["--space-12", "48px", "섹션 사이"],
] as const satisfies readonly Token[];

export const RADII = [
  ["--round-sm", "12px", "입력창"],
  ["--round-md", "16px", "버튼"],
  ["--round-lg", "24px", "카드"],
  ["--round-xl", "32px", "배너"],
  ["--round-pill", "999px", "배지"],
] as const satisfies readonly Token[];

export const SHADOWS = [
  ["--shadow-card", "0 4px 16px #492B140A", "카드"],
  ["--shadow-float", "0 10px 30px #48270E1F", "떠 있는 메뉴"],
  ["--shadow-dialog", "0 24px 64px #3A211533", "대화상자"],
] as const satisfies readonly Token[];

export const MOTION = [
  ["--motion-fast", "160ms", "누르기와 포커스"],
  ["--motion-base", "240ms", "메뉴와 안내"],
  ["--motion-spring", "400ms", "일러스트 반응"],
  ["--ease-spring", "cubic-bezier(0.34, 1.55, 0.6, 1)", "탄성 곡선"],
] as const satisfies readonly Token[];

export const TOKEN_LIST = [
  ...Object.values(PALETTES).flat(),
  ...FONTS,
  ...TYPOGRAPHY,
  ...SPACING,
  ...RADII,
  ...SHADOWS,
  ...MOTION,
] as const;

export const DESIGN_TOKENS = Object.fromEntries(
  TOKEN_LIST.map(([name, value]) => [name, value]),
);
