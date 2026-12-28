"use client";

import { ImageOff, Maximize2, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";

interface ProductPhotoProps {
  src: string | null;
  name: string;
  zoomable?: boolean;
}

export default function ProductPhoto({ src, name, zoomable = false }: ProductPhotoProps) {
  const [failed, setFailed] = useState<string | null>(null);
  const [loaded, setLoaded] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  // 서버에서 그린 이미지가 이벤트 등록 전에 로드되거나 실패한 경우도 처리합니다.
  const checkImage = useCallback(
    (image: HTMLImageElement | null) => {
      if (!image?.complete || !src) return;
      if (image.naturalWidth) setLoaded(src);
      else setFailed(src);
    },
    [src],
  );

  if (!src || src === failed) {
    return (
      <div className="product-photo missing" role="img" aria-label={`${name} 이미지 없음`}>
        <ImageOff aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="product-photo" data-loading={src !== loaded}>
      {/* 상품 이미지 호스트는 관리자가 설정합니다. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={src}
        ref={checkImage}
        src={src}
        alt={name}
        loading={zoomable ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(src)}
        onError={() => setFailed(src)}
      />
      {zoomable && (
        <>
          <button
            type="button"
            className="photo-zoom"
            onClick={() => dialog.current?.showModal()}
            aria-label={`${name} 사진 크게 보기`}
            aria-haspopup="dialog"
          >
            <Maximize2 size={19} />
          </button>
          <dialog
            aria-label={`${name} 사진`}
            ref={dialog}
            className="photo-dialog"
            onClick={(event) => {
              if (event.target === event.currentTarget) dialog.current?.close();
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={name} loading="lazy" />
            <button
              type="button"
              aria-label="사진 닫기"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </dialog>
        </>
      )}
    </div>
  );
}
