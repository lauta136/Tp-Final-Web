import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useSession } from "../lib/authClient";
import { Loading } from "./Status";

/** Ruta privada: sin sesión iniciada redirige al inicio de sesión. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { data: session, isPending } = useSession();
  const location = useLocation();

  if (isPending) return <Loading text="Verificando sesión…" />;
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

/** Ruta de administración: además de sesión, exige el rol admin. */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { data: session } = useSession();
  if (session && session.user.role !== "admin") {
    return (
      <section className="page narrow center">
        <h1>Acceso denegado</h1>
        <p className="muted">Tu usuario no tiene permisos para acceder al panel de administración.</p>
      </section>
    );
  }
  return <RequireAuth>{children}</RequireAuth>;
}
