# 코드 컨벤션

이 프로젝트의 기본 코드 작성 스타일과 네이밍 규칙을 정리한 문서입니다. 현재 저장소에 작성된 코드 스타일(스페이스 2칸, 큰따옴표, 세미콜론 사용 등)을 기준으로 통일합니다.

## 1. 들여쓰기 및 공백

- 들여쓰기는 **스페이스 2칸**을 사용합니다. 탭(`\t`)은 사용하지 않습니다.
- 객체 중괄호 안쪽에 공백을 1칸 둡니다. (`{ name, age }`)
- 여는 중괄호(`{`)는 같은 줄에 둡니다. (1TBS 스타일)
- 연속 빈 줄은 최대 1줄만 허용합니다.
- 줄 끝의 불필요한 공백(후행 공백)은 남기지 않습니다.

```ts
// 권장
const user = { name: "홍길동", age: 25 };

if (user.age >= 20) {
  console.log(user.name);
}
```

## 2. 따옴표

- 문자열은 **큰따옴표(`"`)**를 기본으로 사용합니다.
- 문자열 내부에 큰따옴표가 포함될 때는 작은따옴표(`'`)나 템플릿 리터럴(`` ` ``)을 사용합니다.
- 문자열 결합이 필요할 때는 `+` 대신 템플릿 리터럴을 사용합니다.

```ts
// 권장
const role = "admin";
const message = `현재 권한은 ${role}입니다.`;
const quote = '설정 파일은 "next.config.ts"입니다.';
```

## 3. 세미콜론

- 문장 끝에 세미콜론(`;`)을 **항상 사용**합니다.

```ts
// 권장
const count = 10;
export const DEFAULT_LOCALE = "ko";
```

## 4. 후행 쉼표

- 여러 줄에 걸친 객체, 배열, 함수 인자 및 매개변수 마지막 항목 뒤에 **후행 쉼표(trailing comma)**를 항상 붙입니다.
- Git diff에서 항목 추가 및 삭제 시 변경 줄을 최소화하기 위함입니다.

```ts
// 권장
const config = {
  host: "localhost",
  port: 3000,
};

const items = [
  "alpha",
  "beta",
];
```

## 5. 줄 길이 및 줄바꿈

- 한 줄 길이는 **80자 이내를 권장**하고, 최대 100자를 넘지 않도록 합니다.
- 인자 목록, JSX 속성, 메서드 체이닝이 길어지면 줄바꿈합니다.
- 줄바꿈 문자는 LF(`\n`)를 사용합니다.
- 모든 파일 끝에는 빈 줄 1개를 유지합니다.

## 6. 변수 선언

- 기본적으로 `const`를 사용합니다.
- 재할당이 꼭 필요한 경우에만 `let`을 사용합니다.
- `var`는 사용하지 않습니다.
- 하나의 선언문에 하나의 변수만 선언합니다.

```ts
// 권장
const userName = "홍길동";
let retryCount = 0;

// 지양
var oldStyle = true;
const a = 1, b = 2;
```

## 7. 값 작성 및 연산자

- 동등 비교는 항상 엄격한 비교(`===`, `!==`)를 사용합니다.
- 기본값 처리에는 `||` 대신 nullish 병합 연산자(`??`)를 우선합니다. (빈 문자열이나 `0`이 유효한 값일 때 버그 방지)
- 중첩 속성 접근에는 옵셔널 체이닝(`?.`)을 사용합니다.
- 객체에서 키와 변수명이 같으면 축약 문법을 사용합니다. (`{ id, title }`)
- 배열/객체 값은 필요할 때 구조 분해 할당을 사용합니다.

```ts
// 권장
const displayName = user?.nickname ?? "익명";
const payload = { id, title };

// 지양
const displayName = (user && user.nickname) || "익명";
```

## 8. 네이밍 규칙

- 의미를 알기 어려운 축약(`d`, `tmp`, `val`, `res2`, `data1`)을 피합니다.
- 반복문 인덱스(`i`, `j`)나 널리 통용되는 약어(`id`, `url`, `api`, `db`, `html`)만 예외적으로 허용합니다.
- 단일 값은 단수(`user`), 배열이나 목록은 복수(`users` 또는 `userList`)로 구분합니다.

| 대상 | 규칙 | 예시 |
| --- | --- | --- |
| 변수 / 함수 / 메서드 | `camelCase` | `userProfile`, `fetchUserById` |
| Boolean 변수 / 함수 | `is`, `has`, `can`, `should` 접두사 | `isLoading`, `hasPermission`, `canEdit` |
| 상수 (불변 설정값) | `UPPER_SNAKE_CASE` | `MAX_RETRY_COUNT`, `DEFAULT_TIMEOUT_MS` |
| 컴포넌트 / 클래스 | `PascalCase` | `UserCard`, `OrderService` |
| 타입 / 인터페이스 | `PascalCase` (`I`, `T` 접두사 미사용) | `User`, `CreatePostInput` |
| 이벤트 핸들러 (내부) | `handle` + 대상 + 동작 | `handleSubmit`, `handleModalClose` |
| 이벤트 핸들러 (Props) | `on` + 대상 + 동작 | `onSubmit`, `onClose` |
| 커스텀 훅 | `use` 접두사 (`camelCase`) | `useDebounce`, `useModal` |
| 폴더명 | `kebab-case` | `user-profile`, `order-history` |
| 일반 파일명 | `kebab-case` | `format-date.ts`, `user-card.tsx` |
| DB 컬럼명 | `snake_case` | `created_at`, `user_id` |
| 환경변수 | `UPPER_SNAKE_CASE` | `DATABASE_URL`, `DATABASE_CA_PATH` |

## 9. 함수 작성 방식

- 하나의 함수는 한 가지 일만 하도록 작게 유지합니다.
- 함수명은 동작을 드러내는 동사로 시작합니다. (`get`, `create`, `update`, `delete`, `format`, `parse`, `validate`)
- 화살표 함수의 매개변수는 1개여도 괄호로 감쌉니다. (`(item) => item.id`)
- 깊은 `if / else` 중첩 대신 조기 반환(early return)을 사용합니다.
- 매개변수가 3개를 넘으면 객체 형태로 받습니다.
- 비동기 처리는 `.then()` 체이닝보다 `async / await`를 우선합니다.

```ts
// 권장: 조기 반환 + 객체 매개변수
function createUserLabel({ name, role, isActive }: UserLabelParams) {
  if (!isActive) {
    return "비활성 사용자";
  }

  if (role === "admin") {
    return `${name} (관리자)`;
  }

  return name;
}
```

## 10. TypeScript 작성 방식

- `any` 사용을 금지합니다. 타입을 모를 때는 `unknown`으로 받은 뒤 타입을 좁힙니다.
- 불필요한 타입 단언(`as SomeType`)과 non-null 단언(`!`)을 최소화하고, 조건문으로 안전하게 검증합니다.
- 타입만 가져올 때는 `import type`을 사용합니다.
- 단순 객체나 유니온/교차 타입에는 `type`, 확장이 필요한 계약이나 클래스 구현에는 `interface`를 권장하며, 한 파일 내에서는 일관되게 유지합니다.

## 11. Import 순서 및 경로

- 같은 폴더(`./`)나 바로 상위 폴더(`../`)는 상대 경로를 쓸 수 있고, 그보다 깊어지면 `@/*` 경로 별칭을 사용합니다.
- Import는 아래 순서로 묶고 그룹 사이에 빈 줄 1개를 둡니다.

```ts
// 1. 프레임워크 및 런타임 기본 모듈
import type { Metadata } from "next";
import { readFileSync } from "node:fs";

// 2. 외부 패키지
import { Pool } from "pg";

// 3. 내부 모듈 (@/* 별칭)
import { pool } from "@/lib/db";

// 4. 상대 경로 및 스타일
import "./globals.css";
```

## 12. 주석 작성 방식

- 코드만 봐도 알 수 있는 내용("무엇")보다 **이유나 제약 사항("왜")**을 적습니다.
- 한 줄 주석은 `// 내용`처럼 슬래시 뒤에 공백을 1칸 둡니다.
- 미완성 작업이나 주의가 필요한 곳은 태그를 통일합니다.
  - `// TODO: 추후 처리할 작업`
  - `// FIXME: 수정이 필요한 버그`
  - `// NOTE: 동작 이해를 위해 알아둘 제약 사항`
- 사용하지 않는 주석 처리된 코드는 남겨 두지 않고 삭제합니다. (이력은 Git으로 확인)

## 13. Git 브랜치명

현재 저장소 히스토리(`feature/1-member`, `chore/env-example-gitignore`)에 맞춘 규칙입니다.

- 이슈가 있는 작업은 `<타입>/<이슈번호>-<간단한-설명>` 형식으로 작성합니다. 설명은 `kebab-case`를 사용합니다.
- 이슈가 없는 작업에만 `<타입>/<간단한-설명>` 형식을 사용합니다.
- 이슈의 Development에서 작업 브랜치를 연결하고 이슈와 PR을 각각 [팀 프로젝트](https://github.com/users/bstaran/projects/5)에 등록합니다.
- 예시:
  - `feature/1-member`
  - `fix/login-redirect`
  - `chore/env-example-gitignore`

## 14. Git 커밋 메시지

- 형식: `<타입>: <변경 내용 요약>`

| 타입 | 설명 |
| --- | --- |
| `feat` | 새로운 기능 추가 |
| `fix` | 버그 수정 |
| `refactor` | 동작 변경 없는 코드 구조 개선 |
| `style` | 포맷팅, 공백, 세미콜론 등 스타일 수정 |
| `docs` | 문서 추가 및 수정 |
| `test` | 테스트 코드 추가 및 수정 |
| `chore` | 설정, 패키지, `.gitignore` 등 기타 작업 |

## 15. PR 전 기본 점검

- [ ] `npm run lint` 통과
- [ ] `npx tsc --noEmit` 통과
- [ ] 불필요한 `console.log`, 미사용 import/변수, 주석 처리된 코드 제거
- [ ] 변수명과 함수명이 네이밍 규칙과 의도에 맞는지 확인
- [ ] 스페이스 2칸, 큰따옴표, 세미콜론 등 포맷팅 규칙 준수
