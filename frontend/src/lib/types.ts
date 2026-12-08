export interface Paginated<T> {
  data: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface ListParams {
  page?: number;
  limit?: number;
  search?: string;
  incluirInactivos?: boolean;
}

/** Resumen de equipo que devuelve el backend al hacer populate. */
export interface EquipoResumen {
  _id: string;
  nombre: string;
  ciudad: string;
  colores?: string;
  activo: boolean;
}

export interface Auditoria {
  _id: string;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}
