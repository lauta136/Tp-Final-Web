import { NavLink, Outlet } from "react-router";

export function AdminLayout() {
  return (
    <section className="page">
      <header className="page-header">
        <h1>Panel de administración</h1>
        <p className="muted">Alta, modificación y baja de los datos de la liga.</p>
      </header>
      <nav className="tabs" aria-label="Secciones de administración">
        <NavLink to="/admin/equipos">Equipos</NavLink>
        <NavLink to="/admin/jugadores">Jugadores</NavLink>
        <NavLink to="/admin/partidos">Partidos</NavLink>
        <NavLink to="/admin/usuarios">Usuarios y sesiones</NavLink>
      </nav>
      <Outlet />
    </section>
  );
}
