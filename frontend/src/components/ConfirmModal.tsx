import type { ReactNode } from "react";
import { Modal } from "./Modal";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Confirmación previa a toda eliminación, con opciones para cancelar o confirmar. */
export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirmar",
  danger = true,
  loading = false,
  error,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <Modal open={open} title={title} onClose={onCancel} size="sm">
      <div className="confirm-message">{message}</div>
      {error && <p className="alert alert-error">{error}</p>}
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={loading}>
          Cancelar
        </button>
        <button
          type="button"
          className={`btn ${danger ? "btn-danger" : "btn-primary"}`}
          onClick={onConfirm}
          disabled={loading}
          autoFocus
        >
          {loading ? "Procesando…" : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
