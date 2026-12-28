"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Download, LoaderCircle, Play, Square } from "lucide-react";

import { useToast } from "@/components/common/toast-provider";
import { MOTION } from "@/lib/design-tokens";

import { Choices, useCopyValue } from "./guide-controls";

// 24fps로 만든 72프레임짜리 투명 WebP를 요청할 때만 내려받습니다.
const DRAW_DURATION = 3000;

export function StudioArtist() {
  const [phase, setPhase] = useState<"still" | "loading" | "playing">("still");
  const animation = useRef<HTMLImageElement>(null);
  const { showToast } = useToast();
  const active = phase !== "still";
  const label = active ? "그림 그리기 멈추기" : "화가 방긋이 그림 그리기 재생";

  useEffect(() => {
    if (phase !== "playing") return;
    // 같은 주소를 다시 지정하면 브라우저가 캐시한 단발성 WebP도 첫 프레임부터 시작합니다.
    const image = animation.current;
    if (image?.currentSrc) image.setAttribute("src", image.currentSrc);

    const timeout = window.setTimeout(() => setPhase("still"), DRAW_DURATION);
    return () => window.clearTimeout(timeout);
  }, [phase]);

  return (
    <button
      type="button"
      className="guide-artist"
      aria-label={label}
      title={label}
      data-active={active}
      onClick={() => setPhase(active ? "still" : "loading")}
    >
      <Image
        src="/banggut/studio.webp"
        alt=""
        width={1344}
        height={756}
        loading="eager"
        unoptimized
        style={{ visibility: phase === "playing" ? "hidden" : "visible" }}
      />
      {active && (
        <Image
          ref={animation}
          src="/banggut/studio-draw.webp"
          className="absolute inset-0"
          alt=""
          width={800}
          height={450}
          loading="eager"
          unoptimized
          onLoad={() => setPhase("playing")}
          onError={() => {
            setPhase("still");
            showToast({
              variant: "error",
              message: "방긋이의 동작을 불러오지 못했어요. 다시 눌러 주세요.",
            });
          }}
        />
      )}
      <span aria-hidden="true">
        {phase === "loading" ? (
          <LoaderCircle className="animate-spin" size={16} />
        ) : active ? (
          <Square fill="currentColor" size={12} />
        ) : (
          <Play size={15} fill="currentColor" />
        )}
      </span>
    </button>
  );
}

const ICONS = [
  ["everything", "전체 상품"],
  ["storage", "수납"],
  ["kitchen", "주방"],
  ["lamp", "조명"],
  ["gift", "패키지"],
  ["star", "평점"],
  ["new", "신상품"],
  ["wallet", "예산"],
  ["buddy", "방긋이"],
  ["measure", "치수"],
] as const;

export function IconGallery() {
  return (
    <div className="guide-icons">
      {ICONS.map(([key, name]) => {
        const src = `/banggut/icons/${key}.webp`;
        return (
          <a key={key} href={src} download aria-label={`${name} 아이콘 받기`}>
            <Image src={src} alt="" width={96} height={96} unoptimized />
            <span>
              {name}
              <Download size={14} />
            </span>
          </a>
        );
      })}
    </div>
  );
}

const CLIPS = {
  인사: { film: "hello", alt: "방긋이가 앞발을 흔들며 인사해요." },
  하이파이브: {
    film: "high-five",
    alt: "방긋이가 앞발을 내밀어 하이파이브를 해요.",
  },
  "주문 완료": {
    film: "thanks",
    alt: "방긋이가 선물과 함께 주문 완료를 축하해요.",
  },
} as const;

export function MotionGallery() {
  const [selected, setSelected] = useState<keyof typeof CLIPS>("인사");
  const { film, alt } = CLIPS[selected];
  const src = `/banggut/${film}.mp4`;
  const { copy } = useCopyValue();

  return (
    <div className="guide-panel guide-motion">
      <div>
        <Choices
          label="애니메이션 선택"
          options={Object.keys(CLIPS) as (keyof typeof CLIPS)[]}
          selected={selected}
          onChange={setSelected}
        />
        <video
          key={film}
          aria-label={alt}
          src={src}
          width={640}
          height={400}
          poster={`/banggut/${film}.webp`}
          controls
          muted
          playsInline
          preload="none"
        />
        <a href={src} download>
          <Download size={16} />
          {selected} 영상 받기
        </a>
      </div>
      <div>
        <h3>움직임과 속도</h3>
        <p>
          버튼은 빠르게, 일러스트는 통통 튀듯 움직여요. 속도와 곡선을 눌러 변수를 복사해
          보세요.
        </p>
        {MOTION.map(([key, value, name]) => (
          <button
            key={key}
            type="button"
            onClick={() => copy(`var(${key})`, name)}
            title={key}
          >
            <span>{name}</span>
            <code>{value}</code>
          </button>
        ))}
        <p>기기에서 동작 줄이기를 켜면 자동 재생과 화면 전환 효과를 꺼요.</p>
      </div>
    </div>
  );
}
