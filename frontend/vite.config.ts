import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react()],
    server: {
      port: 5173,
      // En desarrollo, /api se reenvía al backend: el navegador ve un único origen
      // y las cookies de sesión de Better Auth funcionan sin configuración extra.
      proxy: {
        "/api": { target: env.VITE_API_PROXY_TARGET || "http://localhost:3000", changeOrigin: false },
      },
    },
  };
});
