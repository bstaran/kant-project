"use client";

import { X } from "lucide-react";
import { useLayoutEffect, useId, useRef, type ReactNode } from "react";

import Button from "@/components/ui/button";

type ModalProps = {
  title: string;
  children: ReactNode;
  onClose: () => void;
  onConfirm: () => void;
  confirmLabel: string;
  cancelLabel?: string;
  disabled?: boolean;
  busy?: boolean;
  danger?: boolean;
};

export default function Modal({
  title,
  children,
  onClose,
  onConfirm,
  confirmLabel,
  cancelLabel = "닫기",
  disabled,
  busy,
  danger,
}: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="modal"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(event) => {
        if (!busy && event.target === event.currentTarget) onClose();
      }}
    >
      <div className="grid gap-5 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 id={titleId} className="text-xl font-bold">{title}</h2>
          <button
            type="button"
            className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-gray-100"
            aria-label="모달 닫기"
            onClick={onClose}
            disabled={busy}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {children}
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={onClose} disabled={busy}>
            {cancelLabel}
          </Button>
          <Button
            variant={danger ? "danger" : "primary"}
            disabled={disabled}
            busy={busy}
            onClick={onConfirm}
          >
            {busy ? "처리 중" : confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
