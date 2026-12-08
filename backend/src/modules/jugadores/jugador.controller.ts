import type { Request, Response } from "express";
import type { QueryFilter } from "mongoose";
import { JugadorModel, type Jugador } from "./jugador.model.js";
import { EquipoModel } from "../equipos/equipo.model.js";
import type { ListJugadoresQuery } from "./jugador.schema.js";
import { isAdmin } from "../../middlewares/auth.js";
import { buildPage } from "../../utils/pagination.js";
import { HttpError, notFound } from "../../utils/httpError.js";
import { escapeRegex, type DeleteQuery } from "../../utils/query.js";
import { isValidObjectId } from "../../utils/objectId.js";

const EQUIPO_FIELDS = "nombre ciudad colores activo";

const assertId = (id: string) => {
  if (!isValidObjectId(id)) throw notFound("Jugador");
};

/** El equipo referenciado debe existir y estar activo. */
async function assertEquipo(equipoId: unknown) {
  if (equipoId === undefined) return;
  const existe = await EquipoModel.exists({ _id: equipoId, activo: true });
  if (!existe) {
    throw new HttpError(400, "Datos inválidos", [
      { campo: "equipo", mensaje: "El equipo indicado no existe o está dado de baja" },
    ]);
  }
}

/** GET /api/jugadores — público. */
export async function listJugadores(req: Request, res: Response) {
  const query = res.locals.query as ListJugadoresQuery;
  const filter: QueryFilter<Jugador> = {};
  if (!(query.incluirInactivos && isAdmin(req))) filter.activo = true;
  if (query.equipo) filter.equipo = query.equipo;
  if (query.posicion) filter.posicion = query.posicion;
  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), "i");
    filter.$or = [{ nombre: regex }, { apellido: regex }];
  }

  const [data, total] = await Promise.all([
    JugadorModel.find(filter)
      .populate("equipo", EQUIPO_FIELDS)
      .sort({ apellido: 1, nombre: 1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .lean(),
    JugadorModel.countDocuments(filter),
  ]);
  res.json(buildPage(data, total, query));
}

/** GET /api/jugadores/:id — público. */
export async function getJugador(req: Request<{ id: string }>, res: Response) {
  assertId(req.params.id);
  const jugador = await JugadorModel.findById(req.params.id).populate("equipo", EQUIPO_FIELDS).lean();
  if (!jugador || (!jugador.activo && !isAdmin(req))) throw notFound("Jugador");
  res.json(jugador);
}

/** POST /api/jugadores — admin. */
export async function createJugador(req: Request, res: Response) {
  await assertEquipo(req.body.equipo);
  const jugador = await JugadorModel.create(req.body);
  await jugador.populate("equipo", EQUIPO_FIELDS);
  res.status(201).json(jugador);
}

/** PUT|PATCH /api/jugadores/:id — admin. */
export async function updateJugador(req: Request<{ id: string }>, res: Response) {
  assertId(req.params.id);
  await assertEquipo(req.body.equipo);
  const jugador = await JugadorModel.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: "after",
    runValidators: true,
  })
    .populate("equipo", EQUIPO_FIELDS)
    .lean();
  if (!jugador) throw notFound("Jugador");
  res.json(jugador);
}

/** DELETE /api/jugadores/:id[?permanente=true] — admin. */
export async function deleteJugador(req: Request<{ id: string }>, res: Response) {
  assertId(req.params.id);
  const { permanente } = res.locals.query as DeleteQuery;

  if (permanente) {
    const jugador = await JugadorModel.findByIdAndDelete(req.params.id).lean();
    if (!jugador) throw notFound("Jugador");
    return res.status(204).end();
  }

  const jugador = await JugadorModel.findByIdAndUpdate(req.params.id, { activo: false }, { returnDocument: "after" }).lean();
  if (!jugador) throw notFound("Jugador");
  res.json({ message: "Jugador dado de baja (baja lógica)", data: jugador });
}
