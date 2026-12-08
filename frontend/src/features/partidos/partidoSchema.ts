import { z } from "zod";

const goles = z.number({ error: "Debe ser un número" }).int("Debe ser un número entero").min(0, "No puede ser negativo");

export const partidoFormSchema = z
  .object({
    equipoLocal: z.string().min(1, "Elegí el equipo local"),
    equipoVisitante: z.string().min(1, "Elegí el equipo visitante"),
    fecha: z.string().min(1, "Indicá fecha y hora"),
    jornada: z.number({ error: "Indicá la jornada" }).int("Debe ser un número entero").min(1, "Debe ser mayor o igual a 1"),
    estadio: z.string().trim().min(2, "El estadio debe tener al menos 2 caracteres").max(80, "Máximo 80 caracteres"),
    jugado: z.boolean(),
    golesLocal: goles.optional(),
    golesVisitante: goles.optional(),
  })
  .superRefine((d, ctx) => {
    if (d.equipoLocal && d.equipoLocal === d.equipoVisitante) {
      ctx.addIssue({ code: "custom", path: ["equipoVisitante"], message: "Debe ser distinto del equipo local" });
    }
    if (d.jugado) {
      if (d.golesLocal === undefined) ctx.addIssue({ code: "custom", path: ["golesLocal"], message: "Indicá los goles" });
      if (d.golesVisitante === undefined) ctx.addIssue({ code: "custom", path: ["golesVisitante"], message: "Indicá los goles" });
      if (d.fecha && new Date(d.fecha) > new Date()) {
        ctx.addIssue({ code: "custom", path: ["fecha"], message: "Un partido futuro no puede figurar como jugado" });
      }
    }
  });

export type PartidoFormValues = z.infer<typeof partidoFormSchema>;
