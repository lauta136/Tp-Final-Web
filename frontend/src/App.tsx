import { Navigate, Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import { RequireAdmin } from "./components/RequireAuth";
import { LoginPage } from "./features/auth/LoginPage";
import { RegisterPage } from "./features/auth/RegisterPage";
import { EquiposAdminPage } from "./features/equipos/EquiposAdminPage";
import { EquiposPage } from "./features/equipos/EquiposPage";
import { AdminLayout } from "./pages/AdminLayout";
import { NotFoundPage } from "./pages/NotFoundPage";

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Rutas públicas */}
        <Route path="equipos" element={<EquiposPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="registro" element={<RegisterPage />} />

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
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
