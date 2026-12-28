import type { ComponentProps } from "react";

import { LoaderCircle } from "lucide-react";

export type ButtonVariant = "primary" | "secondary" | "outline" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  busy?: boolean;
};

export default function Button({
  variant = "primary",
  size = "md",
  busy = false,
  type = "button",
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={`action action-${variant} action-${size} ${className ?? ""}`}
    >
      {busy && <LoaderCircle className="animate-spin" size={18} aria-hidden="true" />}
      {children}
    </button>
  );
}
