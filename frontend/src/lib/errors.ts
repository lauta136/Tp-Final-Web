import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

interface ApiErrorBody {
  message?: string;
  errors?: { campo: string; mensaje: string }[];
}

function body(error: unknown): ApiErrorBody | undefined {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = (error as { data?: unknown }).data;
    if (typeof data === "object" && data !== null) return data as ApiErrorBody;
  }
  return undefined;
}

/** Mensaje legible a partir de un error de RTK Query. */
export function errorMessage(error: unknown, fallback = "Ocurrió un error inesperado"): string {
  const status = typeof error === "object" && error !== null ? (error as { status?: unknown }).status : undefined;
  if (status === "FETCH_ERROR") return "No se pudo conectar con el servidor";
  return body(error)?.message ?? fallback;
}

/**
 * Traslada los errores de validación del backend (400) a los campos del
 * formulario. Devuelve el mensaje general para mostrarlo arriba del formulario.
 */
export function applyServerErrors<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>): string {
  for (const e of body(error)?.errors ?? []) {
    setError(e.campo as Path<T>, { type: "server", message: e.mensaje });
  }
  return errorMessage(error);
}
