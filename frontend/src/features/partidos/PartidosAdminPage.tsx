import { useState } from "react";
import { ConfirmModal } from "../../components/ConfirmModal";
import { Modal } from "../../components/Modal";
import { Pagination } from "../../components/Pagination";
import { Empty, ErrorBox, Loading } from "../../components/Status";
import { errorMessage } from "../../lib/errors";
import { formatDateTime } from "../../lib/format";
import { PartidoForm } from "./PartidoForm";
import { useDeletePartidoMutation, useListPartidosQuery, useUpdatePartidoMutation } from "./partidosApi";
import type { Partido } from "./types";

type Editing = { mode: "create" } | { mode: "edit"; partido: Partido } | null;
type Deleting = { partido: Partido; permanente: boolean } | null;

const titulo = (p: Partido) => `${p.equipoLocal?.nombre ?? "—"} vs ${p.equipoVisitante?.nombre ?? "—"}`;

export function PartidosAdminPage() {
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Editing>(null);
  const [deleting, setDeleting] = useState<Deleting>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const { data, isLoading, isFetching, error } = useListPartidosQuery({ page, limit: 10, incluirInactivos: true });
  const [updatePartido] = useUpdatePartidoMutation();
  const [deletePartido, deleteState] = useDeletePartidoMutation();

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await deletePartido({ id: deleting.partido._id, permanente: deleting.permanente }).unwrap();
      flash(deleting.permanente ? "Partido eliminado definitivamente" : "Partido dado de baja");
      setDeleting(null);
    } catch {
      /* el error se muestra dentro del modal */
    }
  };

  const reactivar = async (partido: Partido) => {
    try {
      await updatePartido({ id: partido._id, body: { activo: true } }).unwrap();
      flash("Partido reactivado");
    } catch (e) {
      flash(errorMessage(e));
    }
  };

  return (
    <section>
      <div className="section-header">
        <div>
          <h2>Partidos</h2>
          <p className="muted">Fixture, resultados y tabla de posiciones.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setEditing({ mode: "create" })}>
          + Nuevo partido
        </button>
      </div>

      <div className="toolbar">{isFetching && !isLoading && <span className="spinner" aria-label="Actualizando" />}</div>

      {notice && <p className="alert alert-success">{notice}</p>}
      {isLoading && <Loading />}
      {error && <ErrorBox error={error} />}
      {data && data.data.length === 0 && <Empty text="Todavía no hay partidos cargados." />}

      {data && data.data.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th className="num">Jor.</th>
                <th>Partido</th>
                <th className="num">Resultado</th>
                <th>Fecha</th>
                <th>Estadio</th>
                <th>Estado</th>
                <th className="actions">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((p) => (
                <tr key={p._id} className={p.activo ? "" : "row-inactive"}>
                  <td className="num">{p.jornada}</td>
                  <td>
                    <strong>{titulo(p)}</strong>
                  </td>
                  <td className="num">{p.jugado ? `${p.golesLocal} - ${p.golesVisitante}` : <span className="muted">—</span>}</td>
                  <td>{formatDateTime(p.fecha)}</td>
                  <td>{p.estadio}</td>
                  <td>
                    {p.activo ? (
                      <span className={`badge ${p.jugado ? "badge-ok" : "badge-info"}`}>{p.jugado ? "Jugado" : "Programado"}</span>
                    ) : (
                      <span className="badge badge-off">Inactivo</span>
                    )}
                  </td>
                  <td className="actions">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing({ mode: "edit", partido: p })}>
                      Editar
                    </button>
                    {p.activo ? (
                      <button type="button" className="btn btn-warn btn-sm" onClick={() => setDeleting({ partido: p, permanente: false })}>
                        Dar de baja
                      </button>
                    ) : (
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => reactivar(p)}>
                        Reactivar
                      </button>
                    )}
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleting({ partido: p, permanente: true })}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && <Pagination {...data.pagination} onChange={setPage} />}

      <Modal
        open={editing !== null}
        title={editing?.mode === "edit" ? "Editar partido" : "Nuevo partido"}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <PartidoForm
            key={editing.mode === "edit" ? editing.partido._id : "new"}
            partido={editing.mode === "edit" ? editing.partido : undefined}
            onCancel={() => setEditing(null)}
            onDone={() => {
              flash(editing.mode === "edit" ? "Partido actualizado" : "Partido creado");
              setEditing(null);
            }}
          />
        )}
      </Modal>

      <ConfirmModal
        open={deleting !== null}
        title={deleting?.permanente ? "Eliminar definitivamente" : "Dar de baja partido"}
        confirmLabel={deleting?.permanente ? "Eliminar definitivamente" : "Dar de baja"}
        loading={deleteState.isLoading}
        error={deleteState.error ? errorMessage(deleteState.error) : null}
        onCancel={() => {
          setDeleting(null);
          deleteState.reset();
        }}
        onConfirm={confirmDelete}
        message={
          deleting?.permanente ? (
            <p>
              Se eliminará el partido <strong>{titulo(deleting.partido)}</strong> de la base de datos. Esta acción{" "}
              <strong>no se puede deshacer</strong>.
            </p>
          ) : (
            deleting && (
              <p>
                El partido <strong>{titulo(deleting.partido)}</strong> dejará de mostrarse y de contar para la tabla (baja lógica).
                Podrás reactivarlo más tarde.
              </p>
            )
          )
        }
      />
    </section>
  );
}
