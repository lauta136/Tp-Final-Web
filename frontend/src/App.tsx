import { Navigate, Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import { RequireAdmin } from "./components/RequireAuth";
import { LoginPage } from "./features/auth/LoginPage";
import { RegisterPage } from "./features/auth/RegisterPage";
import { EquiposAdminPage } from "./features/equipos/EquiposAdminPage";
import { EquiposPage } from "./features/equipos/EquiposPage";
import { JugadoresAdminPage } from "./features/jugadores/JugadoresAdminPage";
import { JugadoresPage } from "./features/jugadores/JugadoresPage";
import { PartidosAdminPage } from "./features/partidos/PartidosAdminPage";
import { PartidosPage } from "./features/partidos/PartidosPage";
import { UsuariosAdminPage } from "./features/usuarios/UsuariosAdminPage";
import { AdminLayout } from "./pages/AdminLayout";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { PrivacidadPage } from "./pages/PrivacidadPage";

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Rutas públicas */}
        <Route index element={<HomePage />} />
        <Route path="equipos" element={<EquiposPage />} />
        <Route path="jugadores" element={<JugadoresPage />} />
        <Route path="partidos" element={<PartidosPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="registro" element={<RegisterPage />} />
        <Route path="privacidad" element={<PrivacidadPage />} />

        {/* Rutas privadas: requieren sesión y rol admin */}
        <Route
          path="admin"
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<Navigate to="equipos" replace />} />
          <Route path="equipos" element={<EquiposAdminPage />} />
          <Route path="jugadores" element={<JugadoresAdminPage />} />
          <Route path="partidos" element={<PartidosAdminPage />} />
          <Route path="usuarios" element={<UsuariosAdminPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
