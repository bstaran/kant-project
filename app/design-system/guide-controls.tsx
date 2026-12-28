"use client";

import { Check, ChevronDown, CodeXml, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useToast } from "@/components/common/toast-provider";

export function useCopyValue() {
  const [copied, setCopied] = useState("");
  const timeout = useRef<number | null>(null);
  const { showToast } = useToast();

  useEffect(
    () => () => {
      if (timeout.current !== null) window.clearTimeout(timeout.current);
    },
    [],
  );

  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
      if (timeout.current !== null) window.clearTimeout(timeout.current);
      timeout.current = window.setTimeout(() => setCopied(""), 1800);
      showToast({ message: `${label} 복사 완료` });
    } catch {
      showToast({
        message: "복사 권한을 확인한 뒤 다시 시도해 주세요.",
        variant: "error",
      });
    }
  }
  return { copied, copy };
}

export function CodeSample({ code }: { code: string }) {
  const { copied, copy } = useCopyValue();
  const done = copied === code;
  return (
    <details className="guide-code">
      <summary>
        <CodeXml size={17} />
        사용 코드
        <ChevronDown size={15} />
      </summary>
      <div>
        <button type="button" onClick={() => copy(code, "사용 코드")}>
          {done ? <Check size={15} /> : <Copy size={15} />}
          {done ? "복사됨" : "복사"}
        </button>
        <pre tabIndex={0}>
          <code>{code}</code>
        </pre>
      </div>
    </details>
  );
}

export function Choices<T extends string>({
  options,
  label,
  selected,
  onChange,
  underline = false,
}: {
  options: readonly T[];
  label: string;
  selected: T;
  onChange: (value: T) => void;
  underline?: boolean;
}) {
  return (
    <div
      className={underline ? "guide-tabs" : "guide-segment"}
      role="group"
      aria-label={label}
    >
      {options.map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={name === selected}
          onClick={() => onChange(name)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
