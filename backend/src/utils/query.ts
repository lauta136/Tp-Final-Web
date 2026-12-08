import { z } from "zod";

/** DELETE ?permanente=true → baja física; sin el parámetro → baja lógica. */
export const deleteQuerySchema = z.object({
  permanente: z.stringbool().default(false),
});

export type DeleteQuery = z.infer<typeof deleteQuerySchema>;

/** Escapa un texto para usarlo dentro de una expresión regular de búsqueda. */
export const escapeRegex = (texto: string) => texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
