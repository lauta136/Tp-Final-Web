import type { Request, Response } from "express";
import type { QueryFilter } from "mongoose";
import { PartidoModel, type Partido } from "./partido.model.js";
import { EquipoModel } from "../equipos/equipo.model.js";
import { reglasPartido, type ListPartidosQuery } from "./partido.schema.js";
import { isAdmin } from "../../middlewares/auth.js";
import { buildPage } from "../../utils/pagination.js";
import { HttpError, notFound } from "../../utils/httpError.js";
import type { DeleteQuery } from "../../utils/query.js";
import { isValidObjectId } from "../../utils/objectId.js";

const EQUIPO_FIELDS = "nombre ciudad colores activo";
const POPULATE = [
  { path: "equipoLocal", select: EQUIPO_FIELDS },
  { path: "equipoVisitante", select: EQUIPO_FIELDS },
];

const assertId = (id: string) => {
  if (!isValidObjectId(id)) throw notFound("Partido");
};

/** Los equipos referenciados deben existir y estar activos. */
async function assertEquipos(body: { equipoLocal?: unknown; equipoVisitante?: unknown }) {
  const errores: { campo: string; mensaje: string }[] = [];
  for (const campo of ["equipoLocal", "equipoVisitante"] as const) {
    if (body[campo] === undefined) continue;
    const existe = await EquipoModel.exists({ _id: body[campo], activo: true });
    if (!existe) errores.push({ campo, mensaje: "El equipo indicado no existe o está dado de baja" });
  }
  if (errores.length) throw new HttpError(400, "Datos inválidos", errores);
}

/** Si el partido no se jugó, no tiene resultado. */
function normalizarResultado<T extends { jugado?: boolean; golesLocal?: number | null; golesVisitante?: number | null }>(
  data: T,
): T {
  if (data.jugado === false) return { ...data, golesLocal: null, golesVisitante: null };
  return data;
}

/** GET /api/partidos — público. */
export async function listPartidos(req: Request, res: Response) {
  const query = res.locals.query as ListPartidosQuery;
  const filter: QueryFilter<Partido> = {};
  if (!(query.incluirInactivos && isAdmin(req))) filter.activo = true;
  if (query.jornada) filter.jornada = query.jornada;
  if (query.jugado !== undefined) filter.jugado = query.jugado;
  if (query.equipo) filter.$or = [{ equipoLocal: query.equipo }, { equipoVisitante: query.equipo }];

  const [data, total] = await Promise.all([
    PartidoModel.find(filter)
      .populate(POPULATE)
      .sort({ fecha: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .lean(),
    PartidoModel.countDocuments(filter),
  ]);
  res.json(buildPage(data, total, query));
}

/** GET /api/partidos/tabla — público. Tabla de posiciones calculada a partir de los partidos jugados. */
export async function tablaPosiciones(_req: Request, res: Response) {
  const [equipos, partidos] = await Promise.all([
    EquipoModel.find({ activo: true }).select("nombre").lean(),
    PartidoModel.find({ activo: true, jugado: true }).lean(),
  ]);

  const filas = new Map(
    equipos.map((e) => [
      String(e._id),
      { equipoId: String(e._id), nombre: e.nombre, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, dg: 0, pts: 0 },
    ]),
  );

  for (const p of partidos) {
    const local = filas.get(String(p.equipoLocal));
    const visitante = filas.get(String(p.equipoVisitante));
    if (!local || !visitante || p.golesLocal == null || p.golesVisitante == null) continue;
    const gl = p.golesLocal;
    const gv = p.golesVisitante;
    local.pj++;
    visitante.pj++;
    local.gf += gl;
    local.gc += gv;
    visitante.gf += gv;
    visitante.gc += gl;
    if (gl > gv) {
      local.pg++;
      local.pts += 3;
      visitante.pp++;
    } else if (gl < gv) {
      visitante.pg++;
      visitante.pts += 3;
      local.pp++;
    } else {
      local.pe++;
      visitante.pe++;
      local.pts++;
      visitante.pts++;
    }
  }

  const tabla = [...filas.values()]
    .map((f) => ({ ...f, dg: f.gf - f.gc }))
    .sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf || a.nombre.localeCompare(b.nombre));

  res.json(tabla);
}

/** GET /api/partidos/:id — público. */
export async function getPartido(req: Request<{ id: string }>, res: Response) {
  assertId(req.params.id);
  const partido = await PartidoModel.findById(req.params.id).populate(POPULATE).lean();
  if (!partido || (!partido.activo && !isAdmin(req))) throw notFound("Partido");
  res.json(partido);
}

/** POST /api/partidos — admin. */
export async function createPartido(req: Request, res: Response) {
  await assertEquipos(req.body);
  const partido = await PartidoModel.create(normalizarResultado(req.body));
  await partido.populate(POPULATE);
  res.status(201).json(partido);
}

/** PUT|PATCH /api/partidos/:id — admin. */
export async function updatePartido(req: Request<{ id: string }>, res: Response) {
  assertId(req.params.id);
  const actual = await PartidoModel.findById(req.params.id).lean();
  if (!actual) throw notFound("Partido");

  // En un PATCH las reglas entre campos se validan sobre el resultado final.
  const cambios = normalizarResultado({ jugado: actual.jugado, ...req.body });
  const errores = reglasPartido({
    equipoLocal: String(cambios.equipoLocal ?? actual.equipoLocal),
    equipoVisitante: String(cambios.equipoVisitante ?? actual.equipoVisitante),
    fecha: cambios.fecha ?? actual.fecha,
    jugado: cambios.jugado,
    golesLocal: cambios.golesLocal !== undefined ? cambios.golesLocal : actual.golesLocal,
    golesVisitante: cambios.golesVisitante !== undefined ? cambios.golesVisitante : actual.golesVisitante,
  });
  if (errores.length) throw new HttpError(400, "Datos inválidos", errores);
  await assertEquipos(req.body);

  const partido = await PartidoModel.findByIdAndUpdate(req.params.id, cambios, {
    returnDocument: "after",
    runValidators: true,
  })
    .populate(POPULATE)
    .lean();
  if (!partido) throw notFound("Partido");
  res.json(partido);
}

/** DELETE /api/partidos/:id[?permanente=true] — admin. */
export async function deletePartido(req: Request<{ id: string }>, res: Response) {
  assertId(req.params.id);
  const { permanente } = res.locals.query as DeleteQuery;

  if (permanente) {
    const partido = await PartidoModel.findByIdAndDelete(req.params.id).lean();
    if (!partido) throw notFound("Partido");
    return res.status(204).end();
  }

  const partido = await PartidoModel.findByIdAndUpdate(req.params.id, { activo: false }, { returnDocument: "after" }).lean();
  if (!partido) throw notFound("Partido");
  res.json({ message: "Partido dado de baja (baja lógica)", data: partido });
}
