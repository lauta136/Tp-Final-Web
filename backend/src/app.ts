import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { toNodeHandler } from "better-auth/node";
import { env } from "./config/env.js";
import { auth, isGoogleEnabled } from "./lib/auth.js";
import { loadSession } from "./middlewares/auth.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";
import { equiposRouter } from "./modules/equipos/equipo.routes.js";
import { jugadoresRouter } from "./modules/jugadores/jugador.routes.js";
import { partidosRouter } from "./modules/partidos/partido.routes.js";
import { swaggerDocument } from "./docs/swagger.js";

export const app = express();

// Render/Vercel están detrás de un proxy: necesario para cookies "secure".
app.set("trust proxy", 1);

app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));

// Better Auth debe montarse antes de express.json(): lee el body por su cuenta.
app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

/** Configuración pública que necesita el frontend. */
app.get("/api/config", (_req, res) => {
  res.json({ googleEnabled: isGoogleEnabled });
});

app.get("/api/docs.json", (_req, res) => {
  res.json(swaggerDocument);
});
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use("/api", loadSession);
app.use("/api/equipos", equiposRouter);
app.use("/api/jugadores", jugadoresRouter);
app.use("/api/partidos", partidosRouter);

app.use(notFoundHandler);
app.use(errorHandler);
