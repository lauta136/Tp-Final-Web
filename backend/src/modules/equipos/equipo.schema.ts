import { z } from "zod";
import { paginationQuerySchema } from "../../utils/pagination.js";

const hoy = () => new Date();

export const createEquipoSchema = z.object({
  nombre: z
    .string({ error: "El nombre es obligatorio" })
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(60, "El nombre no puede superar los 60 caracteres"),
  ciudad: z
    .string({ error: "La ciudad es obligatoria" })
    .trim()
    .min(2, "La ciudad debe tener al menos 2 caracteres")
    .max(60, "La ciudad no puede superar los 60 caracteres"),
  fechaFundacion: z.coerce
    .date({ error: "La fecha de fundación no es válida" })
    .refine((d) => d <= hoy(), "La fecha de fundación no puede ser futura"),
  cantidadSocios: z.coerce
    .number({ error: "La cantidad de socios debe ser un número" })
    .int("La cantidad de socios debe ser un número entero")
    .min(0, "La cantidad de socios no puede ser negativa"),
  colores: z.string().trim().max(60, "Los colores no pueden superar los 60 caracteres").optional(),
  activo: z.boolean({ error: "activo debe ser verdadero o falso" }).optional(),
});

/** PATCH: todos los campos son opcionales, pero debe venir al menos uno. */
export const updateEquipoSchema = createEquipoSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Debe enviar al menos un campo para modificar");

export const listEquiposQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().optional(),
  incluirInactivos: z.stringbool().default(false),
});

export type CreateEquipoInput = z.infer<typeof createEquipoSchema>;
export type UpdateEquipoInput = z.infer<typeof updateEquipoSchema>;
export type ListEquiposQuery = z.infer<typeof listEquiposQuerySchema>;
