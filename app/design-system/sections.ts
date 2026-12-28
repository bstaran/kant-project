import {
  Boxes,
  AppWindow,
  MessageSquareText,
  Hand,
  MousePointerClick,
  Palette,
  Ruler,
  TextCursorInput,
  Type,
  ShoppingBag,
} from "lucide-react";

export const SECTIONS = {
  colors: { name: "색상", icon: Palette },
  typography: { name: "글꼴", icon: Type },
  layout: { name: "간격과 모서리", icon: Ruler },
  buttons: { name: "버튼", icon: MousePointerClick },
  inputs: { name: "입력과 선택", icon: TextCursorInput },
  feedback: { name: "상태와 알림", icon: MessageSquareText },
  modal: { name: "모달", icon: AppWindow },
  shopping: { name: "쇼핑 도구", icon: ShoppingBag },
  icons: { name: "3D 아이콘", icon: Boxes },
  motion: { name: "캐릭터 모션", icon: Hand },
} as const;

export type SectionId = keyof typeof SECTIONS;

export const NAVIGATION = [
  { title: "기본 스타일", items: ["colors", "typography", "layout"] },
  { title: "컴포넌트", items: ["buttons", "inputs", "feedback", "modal", "shopping"] },
  { title: "브랜드", items: ["icons", "motion"] },
] as const satisfies readonly { title: string; items: readonly SectionId[] }[];
