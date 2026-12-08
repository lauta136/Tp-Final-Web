import type { Auditoria, EquipoResumen, ListParams } from "../../lib/types";

export const POSICIONES = ["arquero", "defensor", "mediocampista", "delantero"] as const;
export type Posicion = (typeof POSICIONES)[number];

export const POSICION_LABEL: Record<Posicion, string> = {
  arquero: "Arquero",
  defensor: "Defensor",
  mediocampista: "Mediocampista",
  delantero: "Delantero",
};

export interface Jugador extends Auditoria {
  nombre: string;
  apellido: string;
  fechaNacimiento: string;
  dorsal: number;
  posicion: Posicion;
  goles: number;
  /** Puede ser null si el equipo fue eliminado físicamente. */
  equipo: EquipoResumen | null;
}

export interface JugadorInput {
  nombre: string;
  apellido: string;
  fechaNacimiento: string;
  dorsal: number;
  posicion: Posicion;
  goles?: number;
  equipo: string;
  activo?: boolean;
}

export interface ListJugadoresParams extends ListParams {
  equipo?: string;
  posicion?: Posicion;
}
