import { useState } from "react";
import { ConfirmModal } from "../../components/ConfirmModal";
import { Modal } from "../../components/Modal";
import { Pagination } from "../../components/Pagination";
import { Empty, ErrorBox, Loading } from "../../components/Status";
import { errorMessage } from "../../lib/errors";
import { edad } from "../../lib/format";
import { useDebounce } from "../../lib/useDebounce";
import { useEquiposOptions } from "../equipos/equiposApi";
import { JugadorForm } from "./JugadorForm";
import { useDeleteJugadorMutation, useListJugadoresQuery, useUpdateJugadorMutation } from "./jugadoresApi";
import { POSICION_LABEL, type Jugador } from "./types";

type Editing = { mode: "create" } | { mode: "edit"; jugador: Jugador } | null;
type Deleting = { jugador: Jugador; permanente: boolean } | null;

const nombreCompleto = (j: Jugador) => `${j.nombre} ${j.apellido}`;

export function JugadoresAdminPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [equipo, setEquipo] = useState("");
  const debouncedSearch = useDebounce(search);
  const [editing, setEditing] = useState<Editing>(null);
  const [deleting, setDeleting] = useState<Deleting>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const { data: equipos } = useEquiposOptions();
  const { data, isLoading, isFetching, error } = useListJugadoresQuery({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    equipo: equipo || undefined,
    incluirInactivos: true,
  });
  const [updateJugador] = useUpdateJugadorMutation();
  const [deleteJugador, deleteState] = useDeleteJugadorMutation();

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteJugador({ id: deleting.jugador._id, permanente: deleting.permanente }).unwrap();
      flash(deleting.permanente ? "Jugador eliminado definitivamente" : "Jugador dado de baja");
      setDeleting(null);
    } catch {
      /* el error se muestra dentro del modal */
    }
  };

  const reactivar = async (jugador: Jugador) => {
    try {
      await updateJugador({ id: jugador._id, body: { activo: true } }).unwrap();
      flash("Jugador reactivado");
    } catch (e) {
      flash(errorMessage(e));
    }
  };

  return (
    <section>
      <div className="section-header">
        <div>
          <h2>Jugadores</h2>
          <p className="muted">Planteles de cada equipo.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setEditing({ mode: "create" })}>
          + Nuevo jugador
        </button>
      </div>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Buscar por nombre o apellido…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          aria-label="Buscar jugadores"
        />
        <select
          value={equipo}
          onChange={(e) => {
            setEquipo(e.target.value);
            setPage(1);
          }}
          aria-label="Filtrar por equipo"
        >
          <option value="">Todos los equipos</option>
          {equipos?.data.map((e) => (
            <option key={e._id} value={e._id}>
              {e.nombre}
            </option>
          ))}
        </select>
        {isFetching && !isLoading && <span className="spinner" aria-label="Actualizando" />}
      </div>

      {notice && <p className="alert alert-success">{notice}</p>}
      {isLoading && <Loading />}
      {error && <ErrorBox error={error} />}
      {data && data.data.length === 0 && <Empty text="No hay jugadores que coincidan con el filtro." />}

      {data && data.data.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th className="num">#</th>
                <th>Jugador</th>
                <th>Equipo</th>
                <th>Posición</th>
                <th className="num">Edad</th>
                <th className="num">Goles</th>
                <th>Estado</th>
                <th className="actions">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((j) => (
                <tr key={j._id} className={j.activo ? "" : "row-inactive"}>
                  <td className="num">{j.dorsal}</td>
                  <td>
                    <strong>{nombreCompleto(j)}</strong>
                  </td>
                  <td>{j.equipo?.nombre ?? <span className="muted">—</span>}</td>
                  <td>{POSICION_LABEL[j.posicion]}</td>
                  <td className="num">{edad(j.fechaNacimiento)}</td>
                  <td className="num">{j.goles}</td>
                  <td>
                    <span className={`badge ${j.activo ? "badge-ok" : "badge-off"}`}>{j.activo ? "Activo" : "Inactivo"}</span>
                  </td>
                  <td className="actions">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing({ mode: "edit", jugador: j })}>
                      Editar
                    </button>
                    {j.activo ? (
                      <button type="button" className="btn btn-warn btn-sm" onClick={() => setDeleting({ jugador: j, permanente: false })}>
                        Dar de baja
                      </button>
                    ) : (
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => reactivar(j)}>
                        Reactivar
                      </button>
                    )}
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleting({ jugador: j, permanente: true })}>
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
        title={editing?.mode === "edit" ? "Editar jugador" : "Nuevo jugador"}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <JugadorForm
            key={editing.mode === "edit" ? editing.jugador._id : "new"}
            jugador={editing.mode === "edit" ? editing.jugador : undefined}
            onCancel={() => setEditing(null)}
            onDone={() => {
              flash(editing.mode === "edit" ? "Jugador actualizado" : "Jugador creado");
              setEditing(null);
            }}
          />
        )}
      </Modal>

      <ConfirmModal
        open={deleting !== null}
        title={deleting?.permanente ? "Eliminar definitivamente" : "Dar de baja jugador"}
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
              Se eliminará a <strong>{nombreCompleto(deleting.jugador)}</strong> de la base de datos. Esta acción{" "}
              <strong>no se puede deshacer</strong>.
            </p>
          ) : (
            deleting && (
              <p>
                <strong>{nombreCompleto(deleting.jugador)}</strong> dejará de mostrarse en el sitio público (baja lógica). Podrás
                reactivarlo más tarde.
              </p>
            )
          )
        }
      />
    </section>
  );
}
