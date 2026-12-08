import { useCallback, useEffect, useState } from "react";
import { ConfirmModal } from "../../components/ConfirmModal";
import { Modal } from "../../components/Modal";
import { Pagination } from "../../components/Pagination";
import { Empty, Loading } from "../../components/Status";
import { authClient, useSession } from "../../lib/authClient";
import { formatDateTime } from "../../lib/format";

/*
 * Panel de usuarios, roles y sesiones. Usa los endpoints del plugin "admin" de
 * Better Auth (/api/auth/admin/*), que solo responden a usuarios con rol admin.
 */

interface Usuario {
  id: string;
  name: string;
  email: string;
  role?: string | null;
  createdAt: Date | string;
}

interface Sesion {
  id: string;
  token: string;
  createdAt: Date | string;
  expiresAt: Date | string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

const LIMIT = 10;
const iso = (d: Date | string) => new Date(d).toISOString();

export function UsuariosAdminPage() {
  const { data: session } = useSession();
  const [page, setPage] = useState(1);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [sesionesDe, setSesionesDe] = useState<Usuario | null>(null);
  const [sesiones, setSesiones] = useState<Sesion[] | null>(null);
  const [revocar, setRevocar] = useState<{ sesion?: Sesion; todas?: boolean } | null>(null);
  const [revocando, setRevocando] = useState(false);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const cargarUsuarios = useCallback(async () => {
    setLoading(true);
    const { data, error } = await authClient.admin.listUsers({
      query: { limit: LIMIT, offset: (page - 1) * LIMIT, sortBy: "createdAt", sortDirection: "desc" },
    });
    setLoading(false);
    if (error) return setError(error.message ?? "No se pudieron cargar los usuarios");
    setError(null);
    setUsuarios(data.users as Usuario[]);
    setTotal(data.total);
  }, [page]);

  useEffect(() => {
    void cargarUsuarios();
  }, [cargarUsuarios]);

  const cambiarRol = async (usuario: Usuario, role: "user" | "admin") => {
    const { error } = await authClient.admin.setRole({ userId: usuario.id, role });
    if (error) return flash(error.message ?? "No se pudo cambiar el rol");
    flash(`${usuario.name} ahora tiene rol ${role}`);
    void cargarUsuarios();
  };

  const cargarSesiones = async (usuario: Usuario) => {
    setSesionesDe(usuario);
    setSesiones(null);
    const { data, error } = await authClient.admin.listUserSessions({ userId: usuario.id });
    if (error) {
      flash(error.message ?? "No se pudieron cargar las sesiones");
      return setSesionesDe(null);
    }
    setSesiones(data.sessions as Sesion[]);
  };

  const confirmarRevocar = async () => {
    if (!revocar || !sesionesDe) return;
    setRevocando(true);
    const { error } = revocar.todas
      ? await authClient.admin.revokeUserSessions({ userId: sesionesDe.id })
      : await authClient.admin.revokeUserSession({ sessionToken: revocar.sesion!.token });
    setRevocando(false);
    setRevocar(null);
    if (error) return flash(error.message ?? "No se pudo revocar la sesión");
    flash(revocar.todas ? "Se revocaron todas las sesiones" : "Sesión revocada");
    void cargarSesiones(sesionesDe);
  };

  return (
    <section>
      <div className="section-header">
        <div>
          <h2>Usuarios y sesiones</h2>
          <p className="muted">Roles de acceso y sesiones activas.</p>
        </div>
      </div>

      {notice && <p className="alert alert-success">{notice}</p>}
      {error && <p className="alert alert-error">{error}</p>}
      {loading && <Loading />}
      {!loading && usuarios.length === 0 && !error && <Empty text="No hay usuarios registrados." />}

      {usuarios.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Email</th>
                <th>Alta</th>
                <th>Rol</th>
                <th className="actions">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => {
                const esYo = u.id === session?.user.id;
                const role = u.role ?? "user";
                return (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.name}</strong> {esYo && <span className="muted small">(vos)</span>}
                    </td>
                    <td>{u.email}</td>
                    <td>{formatDateTime(iso(u.createdAt))}</td>
                    <td>
                      <select
                        value={role}
                        disabled={esYo}
                        title={esYo ? "No podés cambiar tu propio rol" : undefined}
                        onChange={(e) => cambiarRol(u, e.target.value as "user" | "admin")}
                        aria-label={`Rol de ${u.name}`}
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="actions">
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => cargarSesiones(u)}>
                        Ver sesiones
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} totalPages={Math.max(1, Math.ceil(total / LIMIT))} total={total} onChange={setPage} />

      <Modal open={sesionesDe !== null} title={`Sesiones de ${sesionesDe?.name ?? ""}`} onClose={() => setSesionesDe(null)}>
        {!sesiones && <Loading />}
        {sesiones && sesiones.length === 0 && <Empty text="El usuario no tiene sesiones activas." />}
        {sesiones && sesiones.length > 0 && (
          <>
            <ul className="session-list">
              {sesiones.map((s) => (
                <li key={s.id}>
                  <div>
                    <strong>{s.userAgent ? s.userAgent.slice(0, 60) : "Dispositivo desconocido"}</strong>
                    <div className="muted small">
                      IP {s.ipAddress || "—"} · iniciada {formatDateTime(iso(s.createdAt))} · vence {formatDateTime(iso(s.expiresAt))}
                    </div>
                  </div>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => setRevocar({ sesion: s })}>
                    Revocar
                  </button>
                </li>
              ))}
            </ul>
            <div className="form-actions">
              <button type="button" className="btn btn-danger" onClick={() => setRevocar({ todas: true })}>
                Revocar todas
              </button>
            </div>
          </>
        )}
      </Modal>

      <ConfirmModal
        open={revocar !== null}
        title="Revocar sesión"
        confirmLabel="Revocar"
        loading={revocando}
        onCancel={() => setRevocar(null)}
        onConfirm={confirmarRevocar}
        message={
          <p>
            {revocar?.todas ? "Se cerrarán todas las sesiones" : "Se cerrará esta sesión"} de <strong>{sesionesDe?.name}</strong>. El
            usuario deberá volver a iniciar sesión.
          </p>
        }
      />
    </section>
  );
}
