import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";

/**
 * Cliente de Better Auth. Usa el mismo origen que el frontend: en desarrollo
 * Vite reenvía /api al backend y en producción lo hace vercel.json.
 */
export const authClient = createAuthClient({
  plugins: [adminClient()],
});

export const { useSession, signIn, signUp, signOut } = authClient;

export type SessionUser = NonNullable<ReturnType<typeof useSession>["data"]>["user"];
