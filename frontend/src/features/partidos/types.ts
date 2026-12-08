import type { Auditoria, EquipoResumen, ListParams } from "../../lib/types";

export interface Partido extends Auditoria {
  equipoLocal: EquipoResumen | null;
  equipoVisitante: EquipoResumen | null;
  fecha: string;
  jornada: number;
  estadio: string;
  jugado: boolean;
  golesLocal: number | null;
  golesVisitante: number | null;
}

export interface PartidoInput {
  equipoLocal: string;
  equipoVisitante: string;
  fecha: string;
  jornada: number;
  estadio: string;
  jugado: boolean;
  golesLocal: number | null;
  golesVisitante: number | null;
  activo?: boolean;
}

export interface ListPartidosParams extends Omit<ListParams, "search"> {
  equipo?: string;
  jornada?: number;
  jugado?: boolean;
}

export interface FilaTabla {
  equipoId: string;
  nombre: string;
  pj: number;
  pg: number;
  pe: number;
  pp: number;
  gf: number;
  gc: number;
  dg: number;
  pts: number;
}
