import { z } from "zod";

const hoy = () => new Date().toISOString().slice(0, 10);

export const equipoFormSchema = z.object({
  nombre: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres").max(60, "Máximo 60 caracteres"),
  ciudad: z.string().trim().min(2, "La ciudad debe tener al menos 2 caracteres").max(60, "Máximo 60 caracteres"),
  fechaFundacion: z
    .string()
    .min(1, "Indicá la fecha de fundación")
    .refine((v) => v <= hoy(), "La fecha de fundación no puede ser futura"),
  cantidadSocios: z
    .number({ error: "Indicá la cantidad de socios" })
    .int("Debe ser un número entero")
    .min(0, "No puede ser negativa"),
  colores: z.string().trim().max(60, "Máximo 60 caracteres"),
});

export type EquipoFormValues = z.infer<typeof equipoFormSchema>;
