import type { Request, Response } from "express";
import type { QueryFilter } from "mongoose";
import { EquipoModel, type Equipo } from "./equipo.model.js";
import { JugadorModel } from "../jugadores/jugador.model.js";
import { PartidoModel } from "../partidos/partido.model.js";
import type { ListEquiposQuery } from "./equipo.schema.js";
import { isAdmin } from "../../middlewares/auth.js";
import { buildPage } from "../../utils/pagination.js";
import { HttpError, notFound } from "../../utils/httpError.js";
import { escapeRegex, type DeleteQuery } from "../../utils/query.js";
import { isValidObjectId } from "../../utils/objectId.js";

const assertId = (id: string) => {
  if (!isValidObjectId(id)) throw notFound("Equipo");
};

/** GET /api/equipos — público. Solo un admin puede pedir los inactivos. */
export async function listEquipos(req: Request, res: Response) {
  const query = res.locals.query as ListEquiposQuery;
  const filter: QueryFilter<Equipo> = {};
  if (!(query.incluirInactivos && isAdmin(req))) filter.activo = true;
  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), "i");
    filter.$or = [{ nombre: regex }, { ciudad: regex }];
  }

  const [data, total] = await Promise.all([
    EquipoModel.find(filter)
      .sort({ nombre: 1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .lean(),
    EquipoModel.countDocuments(filter),
  ]);
  res.json(buildPage(data, total, query));
}

/** GET /api/equipos/:id — público (los inactivos solo los ve un admin). */
export async function getEquipo(req: Request<{ id: string }>, res: Response) {
  assertId(req.params.id);
  const equipo = await EquipoModel.findById(req.params.id).lean();
  if (!equipo || (!equipo.activo && !isAdmin(req))) throw notFound("Equipo");
  res.json(equipo);
}

/** POST /api/equipos — admin. */
export async function createEquipo(req: Request, res: Response) {
  const equipo = await EquipoModel.create(req.body);
  res.status(201).json(equipo);
}

/** PUT|PATCH /api/equipos/:id — admin. */
export async function updateEquipo(req: Request<{ id: string }>, res: Response) {
  assertId(req.params.id);
  const equipo = await EquipoModel.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: "after",
    runValidators: true,
  }).lean();
  if (!equipo) throw notFound("Equipo");
  res.json(equipo);
}

/** DELETE /api/equipos/:id[?permanente=true] — admin. */
export async function deleteEquipo(req: Request<{ id: string }>, res: Response) {
  assertId(req.params.id);
  const { permanente } = res.locals.query as DeleteQuery;

  if (!permanente) {
    const equipo = await EquipoModel.findByIdAndUpdate(req.params.id, { activo: false }, { returnDocument: "after" }).lean();
    if (!equipo) throw notFound("Equipo");
    return res.json({ message: "Equipo dado de baja (baja lógica)", data: equipo });
  }

  const id = req.params.id;
  const [jugadores, partidos] = await Promise.all([
    JugadorModel.countDocuments({ equipo: id }),
    PartidoModel.countDocuments({ $or: [{ equipoLocal: id }, { equipoVisitante: id }] }),
  ]);
  if (jugadores > 0 || partidos > 0) {
    throw new HttpError(
      409,
      `No se puede eliminar definitivamente: el equipo tiene ${jugadores} jugador(es) y ${partidos} partido(s) asociados. Use la baja lógica o elimine primero esos registros.`,
    );
  }
  const equipo = await EquipoModel.findByIdAndDelete(id).lean();
  if (!equipo) throw notFound("Equipo");
  res.status(204).end();
}
