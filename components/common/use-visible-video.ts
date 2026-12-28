"use client";

import { useEffect, useSyncExternalStore, type RefObject } from "react";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function listenToMotionPreference(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function prefersReducedMotion() {
  return window.matchMedia(REDUCED_MOTION).matches;
}

export function useReducedMotion() {
  return useSyncExternalStore(listenToMotionPreference, prefersReducedMotion, () => true);
}

// 현재 장면이 화면 안에 있는 동안만 재생하고, 이미 끝난 축하 장면은 반복하지 않습니다.
export function useVisibleVideo(
  ref: RefObject<HTMLVideoElement | null>,
  paused: boolean,
  onBlocked?: () => void,
) {
  useEffect(() => {
    const video = ref.current;
    if (!video || paused) return;

    let inView = false;
    let disposed = false;
    function syncPlayback() {
      if (!video || disposed || video.ended) return;
      if (!inView || document.hidden) {
        video.pause();
        return;
      }
      video.play().catch((error: DOMException) => {
        if (!disposed && error.name !== "AbortError") onBlocked?.();
      });
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(video);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      disposed = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      video.pause();
    };
  }, [ref, onBlocked, paused]);
}
