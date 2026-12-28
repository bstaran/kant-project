"use client";

import Image from "next/image";
import { useState } from "react";
import { Bell, CheckCircle2, CircleAlert, RotateCcw } from "lucide-react";

import OrderStatusModal from "@/components/admin/order-status-modal";
import { useToast } from "@/components/common/toast-provider";
import BudgetGauge from "@/components/package/budget-gauge";
import { Badge, OrderStatusBadge } from "@/components/ui/badge";
import Button, { type ButtonSize, type ButtonVariant } from "@/components/ui/button";
import QuantityStepper from "@/components/ui/quantity-stepper";
import TextField from "@/components/ui/text-field";
import { formatPrice } from "@/lib/format";
import { ORDER_STATUSES } from "@/lib/order-status";

import { Choices, CodeSample } from "./guide-controls";

const BUTTONS = {
  기본: ["primary", "패키지에 담기"],
  보조: ["secondary", "전체 상품 보기"],
  테두리: ["outline", "이전으로"],
  위험: ["danger", "선택 삭제"],
} as const satisfies Record<string, [ButtonVariant, string]>;
const SIZES = { 작게: "sm", 보통: "md", 크게: "lg" } as const satisfies Record<
  string,
  ButtonSize
>;
const STATES = ["활성", "처리 중", "비활성"] as const;

export function ButtonDemo() {
  const [kind, setKind] = useState<keyof typeof BUTTONS>("기본");
  const [size, setSize] = useState<keyof typeof SIZES>("보통");
  const [state, setState] = useState<(typeof STATES)[number]>("활성");
  const { showToast } = useToast();
  const [variant, label] = BUTTONS[kind];
  const busy = state === "처리 중";
  const disabled = state === "비활성";
  const text = busy ? state : label;
  const code = `import Button from "@/components/ui/button";

export default function ButtonExample() {
  return (
    <Button variant="${variant}" size="${SIZES[size]}"${busy ? " busy" : disabled ? " disabled" : ""}>
      ${text}
    </Button>
  );
}`;

  return (
    <div className="guide-panel">
      <div className="guide-playground">
        <div className="guide-stage">
          <Button
            variant={variant}
            size={SIZES[size]}
            busy={busy}
            disabled={disabled}
            onClick={() => showToast({ message: `${kind} 버튼을 눌렀어요.` })}
          >
            {text}
          </Button>
        </div>
        <div className="guide-config">
          <div>
            <strong>종류</strong>
            <Choices
              label="버튼 종류"
              options={Object.keys(BUTTONS) as (keyof typeof BUTTONS)[]}
              selected={kind}
              onChange={setKind}
            />
          </div>
          <div>
            <strong>크기</strong>
            <Choices
              label="버튼 크기"
              options={Object.keys(SIZES) as (keyof typeof SIZES)[]}
              selected={size}
              onChange={setSize}
            />
          </div>
          <div>
            <strong>상태</strong>
            <Choices
              label="버튼 상태"
              options={STATES}
              selected={state}
              onChange={setState}
            />
          </div>
        </div>
      </div>
      <CodeSample code={code} />
    </div>
  );
}

const FIELD_STATES = ["기본", "오류", "비활성"] as const;
const HINT = "택배를 받을 분의 이름을 입력해 주세요.";
const ERROR = "받는 사람을 입력해 주세요.";

export function FormDemo() {
  const [state, setState] = useState<(typeof FIELD_STATES)[number]>("기본");
  const [name, setName] = useState("");
  const disabled = state === "비활성";
  const error = state === "오류";
  const code = `import TextField from "@/components/ui/text-field";

export default function FieldExample() {
  return (
    <TextField
      label="받는 사람"
      placeholder="예) 김방긋"
      hint="${HINT}"${error ? `\n      error="${ERROR}"` : disabled ? "\n      disabled" : ""}
    />
  );
}`;

  return (
    <div className="guide-panel">
      <div className="guide-playground">
        <div className="guide-stage">
          <TextField
            label="받는 사람"
            placeholder="예) 김방긋"
            value={name}
            autoComplete="off"
            hint={HINT}
            disabled={disabled}
            error={error ? ERROR : undefined}
            onChange={(event) => {
              setName(event.target.value);
              if (error && event.target.value.trim()) setState("기본");
            }}
            onBlur={(event) => {
              if (!event.target.value.trim() && !disabled) setState("오류");
            }}
          />
        </div>
        <div className="guide-config">
          <div>
            <strong>상태</strong>
            <Choices
              label="입력창 상태"
              options={FIELD_STATES}
              selected={state}
              onChange={(next) => {
                if (next === "오류") setName("");
                setState(next);
              }}
            />
          </div>
          <p>빈칸에서 포커스를 옮겨 보세요. 다시 이름을 입력하면 오류 안내가 사라져요.</p>
        </div>
      </div>
      <CodeSample code={code} />
    </div>
  );
}

const FEEDBACK_CODE = `"use client";

import { useToast } from "@/components/common/toast-provider";
import { Badge, OrderStatusBadge } from "@/components/ui/badge";
import Button from "@/components/ui/button";

export default function FeedbackExample() {
  const { showToast } = useToast();

  return (
    <>
      <OrderStatusBadge status="SHIPPING" />
      <Badge tone="danger">품절</Badge>
      <Button variant="outline" size="sm"
        onClick={() => showToast({ message: "패키지에 상품을 담았어요." })}
      >
        성공 알림
      </Button>
    </>
  );
}`;

export function FeedbackDemo() {
  const { showToast } = useToast();
  return (
    <div className="guide-panel">
      <div className="guide-feedback">
        <div>
          <h3>주문과 재고</h3>
          <div>
            {ORDER_STATUSES.map((status) => (
              <OrderStatusBadge key={status} status={status} />
            ))}
            <Badge tone="danger">품절</Badge>
          </div>
        </div>
        <div>
          <h3>
            <Bell size={17} /> 알림 미리보기
          </h3>
          <div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => showToast({ message: "패키지에 상품을 담았어요." })}
            >
              <CheckCircle2 size={16} /> 성공 알림
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                showToast({
                  variant: "error",
                  message: "상품을 담지 못했어요. 다시 시도해 주세요.",
                })
              }
            >
              <CircleAlert size={16} /> 오류 알림
            </Button>
          </div>
        </div>
      </div>
      <CodeSample code={FEEDBACK_CODE} />
    </div>
  );
}

const PRICE = 12500;
const BUDGETS = { 미설정: null, "3만 원": 30000, "5만 원": 50000 } as const;

export function ShoppingDemo() {
  const [quantity, setQuantity] = useState(2);
  const [option, setOption] = useState<keyof typeof BUDGETS>("5만 원");
  const budget = BUDGETS[option];
  const code = `"use client";

import { useState } from "react";
import BudgetGauge from "@/components/package/budget-gauge";
import QuantityStepper from "@/components/ui/quantity-stepper";

export default function BudgetExample() {
  const [quantity, setQuantity] = useState(${quantity});

  return (
    <>
      <QuantityStepper quantity={quantity} onChange={setQuantity} />
      <BudgetGauge totalAmount={quantity * ${PRICE}} targetBudget={${budget}} />
    </>
  );
}`;

  return (
    <div className="guide-panel">
      <div className="guide-cart">
        <div>
          <div className="guide-config">
            <div>
              <strong>예산</strong>
              <Choices
                label="예산 선택"
                options={Object.keys(BUDGETS) as (keyof typeof BUDGETS)[]}
                selected={option}
                onChange={setOption}
              />
            </div>
          </div>
          <div className="guide-cart-item">
            <Image
              src="/banggut/icons/lamp.webp"
              width={66}
              height={66}
              unoptimized
              alt=""
            />
            <div>
              <strong>버섯 무드등</strong>
              <p>{formatPrice(PRICE)}</p>
            </div>
            <QuantityStepper
              quantity={quantity}
              onChange={setQuantity}
              name="버섯 무드등"
            />
          </div>
        </div>
        <div className="guide-budget">
          <BudgetGauge targetBudget={budget} totalAmount={quantity * PRICE} />
        </div>
      </div>
      <div className="guide-reset">
        <p>수량과 예산은 이 예시에서만 바뀌어요.</p>
        <button
          type="button"
          onClick={() => {
            setQuantity(2);
            setOption("5만 원");
          }}
        >
          <RotateCcw size={15} />
          초기화
        </button>
      </div>
      <CodeSample code={code} />
    </div>
  );
}

export function ModalDemo() {
  const [open, setOpen] = useState(false);
  const [scenario, setScenario] = useState<"결제완료" | "배송중" | "저장 실패">("결제완료");
  const code = `"use client";

import { useState } from "react";
import Button from "@/components/ui/button";
import Modal from "@/components/ui/modal";

export default function ModalExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button aria-haspopup="dialog" onClick={() => setOpen(true)}>모달 열기</Button>
      {open && (
        <Modal title="안내" confirmLabel="확인"
          onConfirm={() => setOpen(false)} onClose={() => setOpen(false)}>
          <p>Esc 키나 닫기 버튼으로 돌아갈 수 있어요.</p>
        </Modal>
      )}
    </>
  );
}`;

  return (
    <div className="guide-panel">
      <div className="guide-playground">
        <div className="guide-stage">
          <Button aria-haspopup="dialog" onClick={() => setOpen(true)}>
            주문 상태 변경
          </Button>
          {open && (
            <OrderStatusModal
              orderId="1"
              status={scenario === "배송중" ? "SHIPPING" : "PAID"}
              onClose={() => setOpen(false)}
              onSave={async () => scenario === "저장 실패"
                ? { ok: false, status: 500, message: "저장에 실패했어요. 다시 시도해 주세요." }
                : { ok: true, data: null }}
            />
          )}
        </div>
        <div className="guide-config">
          <div>
            <strong>미리보기</strong>
            <Choices
              label="모달 예시"
              options={["결제완료", "배송중", "저장 실패"] as const}
              selected={scenario}
              onChange={setScenario}
            />
          </div>
          <p className="text-sm text-gray-600">
            주문 취소는 한 번 더 확인해요. 저장 중에는 모달을 닫을 수 없어요.
          </p>
        </div>
      </div>
      <CodeSample code={code} />
    </div>
  );
}
