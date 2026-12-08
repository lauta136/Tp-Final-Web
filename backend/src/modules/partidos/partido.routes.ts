import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth.js";
import { validateBody, validateQuery } from "../../middlewares/validate.js";
import { deleteQuerySchema } from "../../utils/query.js";
import { createPartidoSchema, listPartidosQuerySchema, updatePartidoSchema } from "./partido.schema.js";
import {
  createPartido,
  deletePartido,
  getPartido,
  listPartidos,
  tablaPosiciones,
  updatePartido,
} from "./partido.controller.js";

export const partidosRouter = Router();

partidosRouter.get("/", validateQuery(listPartidosQuerySchema), listPartidos);
// Debe declararse antes de "/:id" para que "tabla" no se interprete como un id.
partidosRouter.get("/tabla", tablaPosiciones);
partidosRouter.get("/:id", getPartido);
partidosRouter.post("/", requireAdmin, validateBody(createPartidoSchema), createPartido);
partidosRouter.put("/:id", requireAdmin, validateBody(createPartidoSchema), updatePartido);
partidosRouter.patch("/:id", requireAdmin, validateBody(updatePartidoSchema), updatePartido);
partidosRouter.delete("/:id", requireAdmin, validateQuery(deleteQuerySchema), deletePartido);
