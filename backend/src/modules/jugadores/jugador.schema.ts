import { z } from "zod";
import { paginationQuerySchema } from "../../utils/pagination.js";
import { objectIdSchema } from "../../utils/objectId.js";
import { POSICIONES } from "./jugador.model.js";

const edad = (fecha: Date) => {
  const hoy = new Date();
  let anios = hoy.getFullYear() - fecha.getFullYear();
  const m = hoy.getMonth() - fecha.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < fecha.getDate())) anios--;
  return anios;
};

export const createJugadorSchema = z.object({
  nombre: z
    .string({ error: "El nombre es obligatorio" })
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(50, "El nombre no puede superar los 50 caracteres"),
  apellido: z
    .string({ error: "El apellido es obligatorio" })
    .trim()
    .min(2, "El apellido debe tener al menos 2 caracteres")
    .max(50, "El apellido no puede superar los 50 caracteres"),
  fechaNacimiento: z.coerce
    .date({ error: "La fecha de nacimiento no es válida" })
    .refine((d) => edad(d) >= 16 && edad(d) <= 60, "El jugador debe tener entre 16 y 60 años"),
  dorsal: z.coerce
    .number({ error: "El dorsal debe ser un número" })
    .int("El dorsal debe ser un número entero")
    .min(1, "El dorsal debe estar entre 1 y 99")
    .max(99, "El dorsal debe estar entre 1 y 99"),
  posicion: z.enum(POSICIONES, { error: `La posición debe ser una de: ${POSICIONES.join(", ")}` }),
  goles: z.coerce
    .number({ error: "Los goles deben ser un número" })
    .int("Los goles deben ser un número entero")
    .min(0, "Los goles no pueden ser negativos")
    .optional(),
  equipo: objectIdSchema("El equipo"),
  activo: z.boolean({ error: "activo debe ser verdadero o falso" }).optional(),
});

export const updateJugadorSchema = createJugadorSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Debe enviar al menos un campo para modificar");

export const listJugadoresQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().optional(),
  equipo: objectIdSchema("equipo").optional(),
  posicion: z.enum(POSICIONES).optional(),
  incluirInactivos: z.stringbool().default(false),
});

export type ListJugadoresQuery = z.infer<typeof listJugadoresQuerySchema>;
