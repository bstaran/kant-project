"use client";

import { useRef } from "react";

import { useReducedMotion, useVisibleVideo } from "@/components/common/use-visible-video";

export default function OrderCelebration() {
  const video = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();

  useVisibleVideo(video, reduced);

  return (
    <video
      ref={video}
      className="celebration"
      aria-hidden="true"
      muted
      playsInline
      preload="none"
      width={800}
      height={500}
      poster="/banggut/thanks.webp"
      src="/banggut/thanks.mp4"
    />
  );
}
