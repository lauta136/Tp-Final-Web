import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth.js";
import { validateBody, validateQuery } from "../../middlewares/validate.js";
import { deleteQuerySchema } from "../../utils/query.js";
import { createEquipoSchema, listEquiposQuerySchema, updateEquipoSchema } from "./equipo.schema.js";
import { createEquipo, deleteEquipo, getEquipo, listEquipos, updateEquipo } from "./equipo.controller.js";

export const equiposRouter = Router();

equiposRouter.get("/", validateQuery(listEquiposQuerySchema), listEquipos);
equiposRouter.get("/:id", getEquipo);
equiposRouter.post("/", requireAdmin, validateBody(createEquipoSchema), createEquipo);
equiposRouter.put("/:id", requireAdmin, validateBody(createEquipoSchema), updateEquipo);
equiposRouter.patch("/:id", requireAdmin, validateBody(updateEquipoSchema), updateEquipo);
equiposRouter.delete("/:id", requireAdmin, validateQuery(deleteQuerySchema), deleteEquipo);
