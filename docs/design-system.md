# 방긋 디자인 시스템

쇼핑몰과 관리자 화면에서 공통으로 사용하는 색상, 글꼴, 컴포넌트와 방긋이 그래픽을 관리합니다. [디자인 가이드](../app/design-system/page.tsx)는 서버 데이터 없이 동작합니다. 가이드 안에서 바꾼 수량과 예산, 입력값은 실제 장바구니와 주문에 영향을 주지 않습니다.

## 가이드 열기

기존 개발 서버의 `/design-system`에 접속합니다. 새로 시작하려면 프로젝트 루트에서 다음 명령을 실행합니다.

```sh
npm run dev
```

기본 포트를 사용하면 [디자인 가이드 열기](http://localhost:3000/design-system)로 바로 이동할 수 있습니다. 쇼핑몰 메뉴와 분리된 공개 정적 페이지이며 검색 엔진에 색인하지 않도록 설정했습니다.

| 확인할 내용 | 사용 방법 |
| --- | --- |
| 색상 | 브랜드, 기본, 상태에서 카드를 누르면 HEX 또는 CSS 변수를 복사합니다. 색상 대비 확인에서 글자와 배경의 명암비를 보고 CSS 조합을 복사합니다. |
| 글꼴과 간격 | 한 문장을 입력해 일곱 가지 글자 스타일을 비교합니다. 간격, 모서리와 그림자는 예시를 눌러 변수를 복사합니다. |
| 컴포넌트 | 버튼의 종류, 크기, 상태를 바꾸거나 입력 오류, 알림을 확인합니다. 사용 코드를 펼쳐 현재 예시의 TSX를 복사합니다. |
| 쇼핑 도구 | 개당 12,500원인 무드등의 수량을 바꿉니다. 예산이 5만 원이면 4개에서 정확히 맞고 5개에서 12,500원을 초과합니다. |
| 브랜드 자료 | 상단의 화가 방긋이를 누르면 3초 동안 그림을 그립니다. 다시 누르면 멈춥니다. 3D 아이콘을 WebP로 내려받고 인사, 하이파이브, 주문 완료 동작을 재생하거나 MP4로 저장합니다. |
| 토큰 받기 | 오른쪽 위에서 CSS 또는 JSON을 고릅니다. 두 형식 모두 같은 CSS 변수 이름과 원본 값을 사용합니다. |

## 토큰 변경하기

[디자인 토큰](../lib/design-tokens.ts)에서 변수 이름, 값, 표시 이름을 관리합니다. [루트 레이아웃](../app/layout.tsx)과 [전역 오류 화면](../app/global-error.tsx)이 `DESIGN_TOKENS`를 문서 루트에 지정합니다. 가이드와 내려받는 파일도 같은 값을 읽습니다. 색상은 명암비를 계산할 수 있도록 불투명한 여섯 자리 HEX로 지정합니다.

- 방긋 오렌지 `--accent`는 일러스트, 그래프와 강조선에 씁니다. 흰 글자가 올라가는 주요 버튼에는 `--action`을 씁니다.
- 배너에는 주아체, 설명과 가격에는 프리텐다드를 씁니다. 글자 스타일은 `font: var(--type-section)`처럼 한 번에 적용합니다. 외부 프로젝트에서 CSS를 쓴다면 글꼴은 따로 불러와야 합니다.
- 간격과 모서리 크기는 `--space-*`, `--round-*`를 사용합니다. 배경 위에 뜨는 메뉴와 대화상자는 `--shadow-float`, `--shadow-dialog`를 구분합니다.
- 입력창과 선택 상자의 테두리에는 `--border-input`을 씁니다. 흰 배경에서 3:1 이상이라 입력 영역을 구분할 수 있습니다. 버튼과 장식용 경계에는 더 옅은 `--border`를 씁니다.
- 선택 상자는 `<select className="control">`로 만들고 `field` 클래스를 지정한 `<label>`로 감쌉니다. 화살표는 공용 스타일이 표시합니다.
- 입력 예시는 모든 입력창에서 `--subtle`을 씁니다.
- 처리 상태는 색상과 문구를 함께 제공합니다. 일반 텍스트와 배경은 4.5:1 이상의 명암비를 유지합니다.

```css
.summary {
  padding: var(--space-6);
  border-radius: var(--round-lg);
  background: var(--surface);
  color: var(--ink);
  box-shadow: var(--shadow-card);
  font: var(--type-body);
}
```

## 공용 컴포넌트 사용하기

| 컴포넌트 | 적용 기준 |
| --- | --- |
| [Button](../components/ui/button.tsx) | 기본 동작은 `type="button"`입니다. 제출할 때는 `type="submit"`을 지정합니다. `busy`는 처리 표시와 비활성화를 함께 적용합니다. 페이지 이동에는 링크에 `action` 계열 클래스를 적용합니다. |
| [TextField](../components/ui/text-field.tsx) | `label`은 항상 표시합니다. `error`가 있으면 `hint` 대신 표시하고 입력칸과 연결합니다. |
| [Badge와 OrderStatusBadge](../components/ui/badge.tsx) | 주문 상태는 [공통 상태 목록](../lib/order-status.ts)의 문구와 아이콘을 사용자와 관리자 화면에서 똑같이 표시합니다. |
| [QuantityStepper](../components/ui/quantity-stepper.tsx) | `onChange`는 변경 후 수량을 전달합니다. 품목별로 `name`을 지정하고 재고에 따른 상한은 `max`로 전달합니다. |
| [BudgetGauge](../components/package/budget-gauge.tsx) | 예산 미설정, 잔액, 정확히 일치, 초과를 구분합니다. 게이지의 길이는 100%로 제한하고 초과 시 실제 사용률과 금액을 표시합니다. |
| [DimensionFields](../components/products/dimension-fields.tsx) | 홈과 상품 목록에서 가로, 깊이, 높이를 cm 단위로 입력합니다. 빈 축은 조건에서 제외하고 입력한 축은 상한을 포함합니다. |
| [ToastProvider](../components/common/toast-provider.tsx) | 성공과 오류에 서로 다른 아이콘과 문구를 씁니다. 키보드 포커스나 포인터가 알림에 머무르는 동안 자동 닫기를 멈춥니다. |

공용 모양은 [UI 스타일](../app/ui.css)에 둡니다. 단일 화면에서만 쓰는 배치와 예시는 해당 화면 옆에서 관리합니다. 다음은 클라이언트 컴포넌트에서 사용하는 예입니다.

```tsx
"use client";

import { useState } from "react";

import BudgetGauge from "@/components/package/budget-gauge";
import QuantityStepper from "@/components/ui/quantity-stepper";

export default function LampPreview() {
  const [quantity, setQuantity] = useState(2);

  return (
    <div className="grid gap-4">
      <QuantityStepper name="버섯 무드등" quantity={quantity} onChange={setQuantity} />
      <BudgetGauge totalAmount={quantity * 12500} targetBudget={50000} />
    </div>
  );
}
```

## 검증

```sh
npx vitest run tests/design-tokens.test.ts
npm run lint
npx tsc --noEmit
```

[토큰 테스트](../tests/design-tokens.test.ts)는 이름 충돌, 누락된 변수 참조, 색상 형식을 확인합니다. 주요 글자색과 검색창 입력 예시는 4.5:1 이상, 입력창 테두리는 3:1 이상인지도 검사합니다. 변경 후에는 실제 화면에서도 다음 항목을 점검합니다.

- 가이드의 PC 목차와 모바일 가로 목차에서 같은 섹션으로 이동하는지 확인합니다.
- 키보드로 버튼과 입력창을 탐색하고 오류를 고쳤을 때 설명과 초점이 올바르게 바뀌는지 확인합니다.
- [동작 줄이기 설정](../components/common/use-visible-video.ts)에 따라 홈과 주문 완료 영상의 자동 재생이 중지되는지 확인합니다. 가이드 영상은 직접 재생합니다.
- 주문 상태를 변경할 때는 사용자 주문 내역과 관리자 화면에서 같은 표시를 사용하는지 확인합니다.
