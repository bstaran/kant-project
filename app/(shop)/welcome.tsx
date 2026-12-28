"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

import Mascot from "./mascot";
import "./welcome.css";

const slides = [
  {
    title: "첫 자취 준비,",
    highlight: "방긋",
    end: "과 함께!",
    description: "내 방에 딱 맞는 다이소와 이케아 꿀템을 찾아봐요.",
    link: "/products",
    label: "상품 둘러보기",
    image: "welcome",
  },
  {
    title: "작은 방을 밝힐",
    highlight: "포근한",
    end: " 조명",
    description: "잠들기 전, 따뜻한 빛으로 하루를 마무리해요.",
    link: "/products?category=조명",
    label: "조명 둘러보기",
    image: "room",
  },
];

export default function Welcome() {
  const start = useRef<Touch | null>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState<boolean | null>(null);
  const slide = slides[index];

  function move(direction: number) {
    setIndex((current) => (current + direction + slides.length) % slides.length);
  }

  return (
    <section
      className={`hero hero-${slide.image}`}
      aria-label="방긋 쇼핑 안내"
      onTouchStart={(event) => {
        start.current =
          event.nativeEvent.touches.length === 1 ? event.nativeEvent.touches[0] : null;
      }}
      onTouchCancel={() => {
        start.current = null;
      }}
      onTouchEnd={(event) => {
        const finish = event.changedTouches[0];
        if (!start.current || !finish) return;
        const dx = finish.clientX - start.current.clientX;
        const dy = finish.clientY - start.current.clientY;
        if (Math.abs(dx) > Math.max(60, Math.abs(dy))) move(dx > 0 ? -1 : 1);
        start.current = null;
      }}
    >
      <div className="hero-copy" aria-live="polite" aria-atomic="true">
        <h1>
          <span>
            {slide.title}
            <svg className="rays" aria-hidden="true" viewBox="0 0 54 49" fill="none">
              <path
                d="m6 23 2-17m11 22 13-19m-2 30 17-7"
                stroke="currentColor"
                strokeWidth="6"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <br />
          <em>
            {slide.highlight}
            <svg viewBox="0 0 130 16" aria-hidden="true">
              <path
                d="M3 10Q59 -1 127 7 M29 14Q67 7 97 11"
                stroke="currentColor"
                fill="none"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </em>
          {slide.end}
        </h1>
        <p>{slide.description}</p>
        <Link className="action" href={slide.link}>
          {slide.label}
          <ArrowRight size={20} strokeWidth={2.5} />
        </Link>
      </div>
      {slide.image === "welcome" ? (
        <Mascot paused={paused} onPauseChange={setPaused} />
      ) : (
        <div className="room-picture">
          <Image src="/banggut/room.webp" alt="" fill loading="eager" unoptimized />
        </div>
      )}
      <div className="hero-controls">
        <button aria-label="이전 배너" onClick={() => move(-1)}>
          <ChevronLeft size={18} />
        </button>
        <span>
          {index + 1} <span>/</span> {slides.length}
        </span>
        <button aria-label="다음 배너" onClick={() => move(1)}>
          <ChevronRight size={18} />
        </button>
      </div>
    </section>
  );
}
