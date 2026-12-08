import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { signOut, useSession } from "../lib/authClient";
import { api } from "../store/api";
import { useAppDispatch } from "../store/hooks";

export function Layout() {
  const { data: session } = useSession();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const isAdmin = session?.user.role === "admin";

  const handleSignOut = async () => {
    await signOut();
    dispatch(api.util.resetApiState());
    navigate("/", { replace: true });
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            <span className="brand-ball" aria-hidden="true" />
            Liga Amateur
          </Link>
          <nav className="nav">
            <NavLink to="/" end>
              Inicio
            </NavLink>
            <NavLink to="/equipos">Equipos</NavLink>
            <NavLink to="/jugadores">Jugadores</NavLink>
            <NavLink to="/partidos">Partidos</NavLink>
            {isAdmin && <NavLink to="/admin">Administración</NavLink>}
          </nav>
          <div className="session">
            {session ? (
              <>
                <span className="user-chip" title={session.user.email}>
                  {session.user.name}
                  <span className={`role role-${session.user.role ?? "user"}`}>{session.user.role ?? "user"}</span>
                </span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={handleSignOut}>
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Iniciar sesión
                </Link>
                <Link to="/registro" className="btn btn-primary btn-sm">
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
      <footer className="footer">
        Liga Amateur · Metodologías y Desarrollos Web · UAI 2026 · <Link to="/privacidad">Privacidad</Link>
      </footer>
    </div>
  );
}
