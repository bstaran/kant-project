"use client";

import { useCallback, useRef, useState } from "react";

import { Hand, Heart, Pause, Play, Sparkle } from "lucide-react";

import { useReducedMotion, useVisibleVideo } from "@/components/common/use-visible-video";

type Reaction = "idle" | "loading" | "playing" | "heart";

interface MascotProps {
  paused: boolean | null;
  onPauseChange: (paused: boolean) => void;
}

export default function Mascot({ paused, onPauseChange }: MascotProps) {
  const greeting = useRef<HTMLVideoElement>(null);
  const highFive = useRef<HTMLVideoElement>(null);
  const [reaction, setReaction] = useState<Reaction>("idle");
  const isHighFive = reaction === "loading" || reaction === "playing";
  const reduced = useReducedMotion();
  const stopped = paused ?? reduced;

  const handleBlocked = useCallback(() => {
    if (isHighFive) setReaction("heart");
    else onPauseChange(true);
  }, [isHighFive, onPauseChange]);

  useVisibleVideo(isHighFive ? highFive : greeting, stopped, handleBlocked);

  function handleHighFive() {
    const video = highFive.current;
    if (!video || isHighFive) return;
    if (stopped) {
      setReaction(reaction === "heart" ? "idle" : "heart");
      return;
    }
    video.currentTime = 0;
    setReaction("loading");
  }

  function handlePause() {
    if (reaction === "heart") setReaction("idle");
    onPauseChange(!stopped);
  }

  return (
    <>
      <div
        className="mascot-stage"
        data-paused={stopped}
        data-reacting={reaction === "playing"}
      >
        <div className="mascot-film" aria-hidden="true">
          <video
            ref={greeting}
            muted
            loop
            playsInline
            preload="none"
            width={1280}
            height={800}
            poster="/banggut/hello.webp"
            src="/banggut/hello.mp4"
          />
          <video
            ref={highFive}
            muted
            playsInline
            preload="none"
            width={1280}
            height={800}
            src="/banggut/high-five.mp4"
            onPlaying={() => setReaction("playing")}
            onEnded={() => {
              if (greeting.current) greeting.current.currentTime = 0;
              setReaction("idle");
            }}
          />
        </div>
        <Sparkle aria-hidden="true" className="glint left" />
        <Sparkle aria-hidden="true" className="glint right" />
        <button
          type="button"
          className="high-five"
          onClick={handleHighFive}
          aria-label="방긋이와 하이파이브"
        >
          <span aria-live="polite">
            {reaction !== "idle" ? (
              <>
                <Heart size={17} fill="currentColor" /> 짝!
              </>
            ) : (
              <>
                <Hand size={17} /> 하이파이브!
              </>
            )}
          </span>
        </button>
      </div>
      <button
        type="button"
        className="motion-switch"
        onClick={handlePause}
        aria-label={stopped ? "방긋이 애니메이션 재생" : "방긋이 애니메이션 일시정지"}
      >
        {stopped ? (
          <Play size={15} fill="currentColor" />
        ) : (
          <Pause size={15} fill="currentColor" />
        )}
      </button>
    </>
  );
}
