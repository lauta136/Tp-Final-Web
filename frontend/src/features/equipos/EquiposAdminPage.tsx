import { useState } from "react";
import { ConfirmModal } from "../../components/ConfirmModal";
import { Modal } from "../../components/Modal";
import { Pagination } from "../../components/Pagination";
import { Empty, ErrorBox, Loading } from "../../components/Status";
import { errorMessage } from "../../lib/errors";
import { formatDate } from "../../lib/format";
import { useDebounce } from "../../lib/useDebounce";
import { EquipoForm } from "./EquipoForm";
import { useDeleteEquipoMutation, useListEquiposQuery, useUpdateEquipoMutation } from "./equiposApi";
import type { Equipo } from "./types";

type Editing = { mode: "create" } | { mode: "edit"; equipo: Equipo } | null;
type Deleting = { equipo: Equipo; permanente: boolean } | null;

export function EquiposAdminPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [editing, setEditing] = useState<Editing>(null);
  const [deleting, setDeleting] = useState<Deleting>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const { data, isLoading, isFetching, error } = useListEquiposQuery({
    page,
    limit: 8,
    search: debouncedSearch || undefined,
    incluirInactivos: true,
  });
  const [updateEquipo] = useUpdateEquipoMutation();
  const [deleteEquipo, deleteState] = useDeleteEquipoMutation();

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteEquipo({ id: deleting.equipo._id, permanente: deleting.permanente }).unwrap();
      flash(deleting.permanente ? "Equipo eliminado definitivamente" : "Equipo dado de baja");
      setDeleting(null);
    } catch {
      /* el error se muestra dentro del modal */
    }
  };

  const reactivar = async (equipo: Equipo) => {
    try {
      await updateEquipo({ id: equipo._id, body: { activo: true } }).unwrap();
      flash("Equipo reactivado");
    } catch (e) {
      flash(errorMessage(e));
    }
  };

  return (
    <section>
      <div className="section-header">
        <div>
          <h2>Equipos</h2>
          <p className="muted">Clubes que participan del torneo.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setEditing({ mode: "create" })}>
          + Nuevo equipo
        </button>
      </div>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Buscar por nombre o ciudad…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          aria-label="Buscar equipos"
        />
        {isFetching && !isLoading && <span className="spinner" aria-label="Actualizando" />}
      </div>

      {notice && <p className="alert alert-success">{notice}</p>}
      {isLoading && <Loading />}
      {error && <ErrorBox error={error} />}
      {data && data.data.length === 0 && <Empty text="No hay equipos que coincidan con la búsqueda." />}

      {data && data.data.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Ciudad</th>
                <th>Fundación</th>
                <th className="num">Socios</th>
                <th>Estado</th>
                <th className="actions">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((e) => (
                <tr key={e._id} className={e.activo ? "" : "row-inactive"}>
                  <td>
                    <strong>{e.nombre}</strong>
                    {e.colores && <div className="muted small">{e.colores}</div>}
                  </td>
                  <td>{e.ciudad}</td>
                  <td>{formatDate(e.fechaFundacion)}</td>
                  <td className="num">{e.cantidadSocios}</td>
                  <td>
                    <span className={`badge ${e.activo ? "badge-ok" : "badge-off"}`}>{e.activo ? "Activo" : "Inactivo"}</span>
                  </td>
                  <td className="actions">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing({ mode: "edit", equipo: e })}>
                      Editar
                    </button>
                    {e.activo ? (
                      <button type="button" className="btn btn-warn btn-sm" onClick={() => setDeleting({ equipo: e, permanente: false })}>
                        Dar de baja
                      </button>
                    ) : (
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => reactivar(e)}>
                        Reactivar
                      </button>
                    )}
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleting({ equipo: e, permanente: true })}>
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
        title={editing?.mode === "edit" ? "Editar equipo" : "Nuevo equipo"}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <EquipoForm
            key={editing.mode === "edit" ? editing.equipo._id : "new"}
            equipo={editing.mode === "edit" ? editing.equipo : undefined}
            onCancel={() => setEditing(null)}
            onDone={() => {
              flash(editing.mode === "edit" ? "Equipo actualizado" : "Equipo creado");
              setEditing(null);
            }}
          />
        )}
      </Modal>

      <ConfirmModal
        open={deleting !== null}
        title={deleting?.permanente ? "Eliminar definitivamente" : "Dar de baja equipo"}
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
              Se eliminará <strong>{deleting.equipo.nombre}</strong> de la base de datos. Esta acción <strong>no se puede deshacer</strong>.
            </p>
          ) : (
            <p>
              <strong>{deleting?.equipo.nombre}</strong> dejará de mostrarse en el sitio público (baja lógica). Podrás reactivarlo más tarde.
            </p>
          )
        }
      />
    </section>
  );
}
