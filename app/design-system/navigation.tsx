"use client";

import { useEffect, useRef, useState } from "react";

import { ArrowUp, ChevronDown, CodeXml, Download, FileJson } from "lucide-react";

import { DESIGN_TOKENS } from "@/lib/design-tokens";

import { NAVIGATION, SECTIONS } from "./sections";

export function GuideNav() {
  const [active, setActive] = useState("colors");
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>(".guide-section"));
    function update() {
      // 앵커 이동 후에도 다음 섹션이 목차에 가려지기 전까지 현재 위치를 유지합니다.
      const threshold = window.innerWidth <= 900 ? 160 : 136;
      const viewed = sections.filter(
        (section) => section.getBoundingClientRect().top <= threshold,
      );
      const atEnd =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
      setActive(atEnd ? "motion" : (viewed.at(-1)?.id ?? "colors"));
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    const bar = nav.current;
    const selected = bar?.querySelector<HTMLElement>("[aria-current]");
    if (!bar || !selected || bar.scrollWidth <= bar.clientWidth) return;
    bar.scrollLeft = selected.offsetLeft - (bar.clientWidth - selected.clientWidth) / 2;
  }, [active]);

  return (
    <nav ref={nav} className="guide-nav" aria-label="디자인 시스템 목차">
      {NAVIGATION.map(({ title, items }) => (
        <div key={title}>
          <p>{title}</p>
          {items.map((id) => {
            const { name, icon: Icon } = SECTIONS[id];
            return (
              <a
                key={id}
                href={`#${id}`}
                aria-current={active === id ? "location" : undefined}
              >
                <Icon aria-hidden="true" size={18} />
                {name}
              </a>
            );
          })}
        </div>
      ))}
      <a className="guide-top-link" href="#start">
        <ArrowUp size={16} />맨 위로
      </a>
    </nav>
  );
}

function downloadTokens(format: "css" | "json") {
  const variables = Object.entries(DESIGN_TOKENS).map(
    ([name, value]) => `  ${name}: ${value};`,
  );
  const content =
    format === "json"
      ? JSON.stringify(DESIGN_TOKENS, null, 2)
      : `:root {\n${variables.join("\n")}\n}`;
  const file = new Blob([`${content}\n`], {
    type: format === "css" ? "text/css" : "application/json",
  });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `banggood-tokens.${format}`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ExportTokens() {
  const panel = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: PointerEvent) {
      if (!panel.current || panel.current.contains(event.target as Node)) return;
      panel.current.open = false;
    }
    document.addEventListener("pointerdown", handleOutsideClick);
    return () => document.removeEventListener("pointerdown", handleOutsideClick);
  }, []);

  function close() {
    if (!panel.current) return;
    panel.current.open = false;
    panel.current.querySelector("summary")?.focus();
  }

  return (
    <details
      className="guide-export"
      ref={panel}
      onKeyDown={(event) => {
        if (event.key === "Escape") close();
      }}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          event.currentTarget.open = false;
        }
      }}
    >
      <summary>
        <Download size={16} />
        토큰 받기
        <ChevronDown size={15} />
      </summary>
      <div>
        <button
          type="button"
          onClick={() => {
            downloadTokens("css");
            close();
          }}
        >
          <CodeXml size={19} />
          CSS 변수
        </button>
        <button
          type="button"
          onClick={() => {
            downloadTokens("json");
            close();
          }}
        >
          <FileJson size={19} />
          JSON 파일
        </button>
      </div>
    </details>
  );
}
