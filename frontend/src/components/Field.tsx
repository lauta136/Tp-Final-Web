import type { ReactNode } from "react";
import type { FieldError } from "react-hook-form";

interface FieldProps {
  label: string;
  htmlFor: string;
  error?: FieldError;
  hint?: string;
  children: ReactNode;
}

/** Etiqueta + control + mensaje de error de validación. */
export function Field({ label, htmlFor, error, hint, children }: FieldProps) {
  return (
    <div className={`field ${error ? "field-invalid" : ""}`}>
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {error ? (
        <span className="field-error" role="alert">
          {error.message}
        </span>
      ) : (
        hint && <span className="field-hint">{hint}</span>
      )}
    </div>
  );
}
