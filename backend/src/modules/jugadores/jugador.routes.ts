import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth.js";
import { validateBody, validateQuery } from "../../middlewares/validate.js";
import { deleteQuerySchema } from "../../utils/query.js";
import { createJugadorSchema, listJugadoresQuerySchema, updateJugadorSchema } from "./jugador.schema.js";
import { createJugador, deleteJugador, getJugador, listJugadores, updateJugador } from "./jugador.controller.js";

export const jugadoresRouter = Router();

jugadoresRouter.get("/", validateQuery(listJugadoresQuerySchema), listJugadores);
jugadoresRouter.get("/:id", getJugador);
jugadoresRouter.post("/", requireAdmin, validateBody(createJugadorSchema), createJugador);
jugadoresRouter.put("/:id", requireAdmin, validateBody(createJugadorSchema), updateJugador);
jugadoresRouter.patch("/:id", requireAdmin, validateBody(updateJugadorSchema), updateJugador);
jugadoresRouter.delete("/:id", requireAdmin, validateQuery(deleteQuerySchema), deleteJugador);
