import { useId, type ComponentProps } from "react";

import { CircleAlert } from "lucide-react";

type TextFieldProps = ComponentProps<"input"> & {
  label: string;
  hint?: string;
  error?: string;
};

export default function TextField({
  id,
  label,
  hint,
  error,
  className,
  ...input
}: TextFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const note = error || hint;
  const noteId = `${fieldId}-note`;
  const describedBy = [input["aria-describedby"], note && noteId].filter(Boolean).join(" ");

  return (
    <div className="field">
      <label htmlFor={fieldId}>{label}</label>
      <input
        {...input}
        id={fieldId}
        className={`control ${className ?? ""}`}
        aria-invalid={error ? true : input["aria-invalid"]}
        aria-describedby={describedBy || undefined}
      />
      {note && (
        <span id={noteId} className={error ? "field-error" : "field-hint"}>
          {error && <CircleAlert size={15} aria-hidden="true" />}
          {note}
        </span>
      )}
    </div>
  );
}
