import { z } from "zod";
import { edad } from "../../lib/format";
import { POSICIONES } from "./types";

export const jugadorFormSchema = z.object({
  nombre: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres").max(50, "Máximo 50 caracteres"),
  apellido: z.string().trim().min(2, "El apellido debe tener al menos 2 caracteres").max(50, "Máximo 50 caracteres"),
  fechaNacimiento: z
    .string()
    .min(1, "Indicá la fecha de nacimiento")
    .refine((v) => {
      const e = edad(v);
      return e >= 16 && e <= 60;
    }, "El jugador debe tener entre 16 y 60 años"),
  dorsal: z
    .number({ error: "Indicá el dorsal" })
    .int("Debe ser un número entero")
    .min(1, "El dorsal debe estar entre 1 y 99")
    .max(99, "El dorsal debe estar entre 1 y 99"),
  posicion: z.enum(POSICIONES, { error: "Elegí una posición" }),
  goles: z.number({ error: "Indicá los goles" }).int("Debe ser un número entero").min(0, "No puede ser negativo"),
  equipo: z.string().min(1, "Elegí un equipo"),
});

export type JugadorFormValues = z.infer<typeof jugadorFormSchema>;
