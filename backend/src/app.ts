import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";

export const app = express();

// Render/Vercel están detrás de un proxy: necesario para cookies "secure".
app.set("trust proxy", 1);

app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});


app.use(notFoundHandler);
app.use(errorHandler);
