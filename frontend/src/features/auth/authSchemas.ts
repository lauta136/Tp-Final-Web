import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Ingresá tu email").pipe(z.email("El email no es válido")),
  password: z.string().min(1, "Ingresá tu contraseña"),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres").max(60, "Máximo 60 caracteres"),
    email: z.string().trim().min(1, "Ingresá tu email").pipe(z.email("El email no es válido")),
    password: z
      .string()
      .min(1, "Ingresá una contraseña")
      .min(8, "La contraseña debe tener al menos 8 caracteres")
      .max(128, "Máximo 128 caracteres"),
    confirmPassword: z.string().min(1, "Repetí la contraseña"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Las contraseñas no coinciden",
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;

/** Traduce los códigos de error de Better Auth. */
export function authErrorMessage(error: { code?: string; message?: string; status?: number } | null | undefined) {
  switch (error?.code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "Email o contraseña incorrectos";
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "Ya existe una cuenta registrada con ese email";
    case "PASSWORD_TOO_SHORT":
      return "La contraseña es demasiado corta";
    case "INVALID_EMAIL":
      return "El email no es válido";
    case "BANNED_USER":
      return "Tu usuario se encuentra suspendido";
    default:
      if (error?.status === 429) return "Demasiados intentos. Esperá unos segundos y volvé a probar.";
      return error?.message || "No se pudo completar la operación";
  }
}
