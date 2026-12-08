import type { Auditoria } from "../../lib/types";

export interface Equipo extends Auditoria {
  nombre: string;
  ciudad: string;
  fechaFundacion: string;
  cantidadSocios: number;
  colores?: string;
}

export interface EquipoInput {
  nombre: string;
  ciudad: string;
  fechaFundacion: string;
  cantidadSocios: number;
  colores?: string;
  activo?: boolean;
}
