import { z } from "zod";
import { paginationQuerySchema } from "../../utils/pagination.js";
import { objectIdSchema } from "../../utils/objectId.js";

const goles = (campo: string) =>
  z.coerce
    .number({ error: `${campo} debe ser un número` })
    .int(`${campo} debe ser un número entero`)
    .min(0, `${campo} no puede ser negativo`)
    .nullable()
    .optional();

const partidoBaseSchema = z.object({
  equipoLocal: objectIdSchema("El equipo local"),
  equipoVisitante: objectIdSchema("El equipo visitante"),
  fecha: z.coerce.date({ error: "La fecha del partido no es válida" }),
  jornada: z.coerce
    .number({ error: "La jornada debe ser un número" })
    .int("La jornada debe ser un número entero")
    .min(1, "La jornada debe ser mayor o igual a 1"),
  estadio: z
    .string({ error: "El estadio es obligatorio" })
    .trim()
    .min(2, "El estadio debe tener al menos 2 caracteres")
    .max(80, "El estadio no puede superar los 80 caracteres"),
  jugado: z.boolean({ error: "jugado debe ser verdadero o falso" }).optional(),
  golesLocal: goles("Los goles del local"),
  golesVisitante: goles("Los goles del visitante"),
  activo: z.boolean({ error: "activo debe ser verdadero o falso" }).optional(),
});

type PartidoInput = Partial<z.infer<typeof partidoBaseSchema>>;

/**
 * Reglas que involucran más de un campo. Se reutilizan en el controlador
 * para validar un PATCH una vez combinado con el documento existente.
 */
export function reglasPartido(data: PartidoInput) {
  const errores: { campo: string; mensaje: string }[] = [];
  if (data.equipoLocal && data.equipoVisitante && String(data.equipoLocal) === String(data.equipoVisitante)) {
    errores.push({ campo: "equipoVisitante", mensaje: "El equipo visitante debe ser distinto del local" });
  }
  if (data.jugado) {
    if (data.golesLocal == null) errores.push({ campo: "golesLocal", mensaje: "Indique los goles del local" });
    if (data.golesVisitante == null) errores.push({ campo: "golesVisitante", mensaje: "Indique los goles del visitante" });
    if (data.fecha && data.fecha > new Date()) {
      errores.push({ campo: "fecha", mensaje: "Un partido con fecha futura no puede figurar como jugado" });
    }
  }
  return errores;
}

const conReglas = <T extends z.ZodType<PartidoInput>>(schema: T) =>
  schema.superRefine((data, ctx) => {
    for (const e of reglasPartido(data)) ctx.addIssue({ code: "custom", path: [e.campo], message: e.mensaje });
  });

export const createPartidoSchema = conReglas(partidoBaseSchema);

export const updatePartidoSchema = conReglas(
  partidoBaseSchema
    .partial()
    .refine((data) => Object.keys(data).length > 0, "Debe enviar al menos un campo para modificar"),
);

export const listPartidosQuerySchema = paginationQuerySchema.extend({
  equipo: objectIdSchema("equipo").optional(),
  jornada: z.coerce.number().int().min(1).optional(),
  jugado: z.stringbool().optional(),
  incluirInactivos: z.stringbool().default(false),
});

export type ListPartidosQuery = z.infer<typeof listPartidosQuerySchema>;
