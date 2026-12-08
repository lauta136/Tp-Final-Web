import { errorMessage } from "../lib/errors";

export const Loading = ({ text = "Cargando…" }: { text?: string }) => (
  <div className="status" role="status">
    <span className="spinner" aria-hidden="true" /> {text}
  </div>
);

export const ErrorBox = ({ error }: { error: unknown }) => (
  <p className="alert alert-error" role="alert">
    {errorMessage(error, "No se pudieron cargar los datos")}
  </p>
);

export const Empty = ({ text }: { text: string }) => <p className="status empty">{text}</p>;
