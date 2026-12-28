"use client";

import { CircleAlert, CircleCheck, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import type { ReactNode } from "react";

const TOAST_DURATION_MS = {
  success: 4000,
  error: 8000,
};

interface ToastInput {
  message: string;
  variant?: keyof typeof TOAST_DURATION_MS;
  link?: { href: string; label: string };
}

interface ToastContextValue {
  showToast: (input: ToastInput) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast는 ToastProvider 안에서만 사용할 수 있습니다.");
  }

  return context;
}

interface ToastProps {
  toast: ToastInput;
  onClose: () => void;
}

function Toast({ toast, onClose }: ToastProps) {
  const { message, variant = "success", link } = toast;
  const pathname = usePathname();
  const [origin] = useState(pathname);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const isPaused = isHovered || isFocused;

  useEffect(() => {
    if (origin !== pathname) {
      onClose();
      return;
    }
    if (isPaused) {
      return;
    }

    const timerId = window.setTimeout(onClose, TOAST_DURATION_MS[variant]);
    return () => window.clearTimeout(timerId);
  }, [isPaused, onClose, origin, pathname, variant]);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      className="toast-message"
      data-variant={variant}
    >
      {variant === "error" ? (
        <CircleAlert size={20} aria-hidden="true" />
      ) : (
        <CircleCheck size={20} aria-hidden="true" />
      )}
      <p>{message}</p>
      {link && (
        <Link href={link.href} onClick={onClose} className="shrink-0 underline">
          {link.label}
        </Link>
      )}
      <button type="button" aria-label="알림 닫기" onClick={onClose}>
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<(ToastInput & { id: number }) | null>(null);

  const showToast = useCallback((input: ToastInput) => {
    setToast((previous) => ({ ...input, id: (previous?.id ?? 0) + 1 }));
  }, []);
  const handleClose = useCallback(() => setToast(null), []);
  const contextValue = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-4 bottom-[max(24px,env(safe-area-inset-bottom))] z-50 flex justify-center"
      >
        {toast && <Toast key={toast.id} toast={toast} onClose={handleClose} />}
      </div>
    </ToastContext.Provider>
  );
}
