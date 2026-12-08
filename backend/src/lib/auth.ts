import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { admin } from "better-auth/plugins";
import { env } from "../config/env.js";
import { mongoClient } from "../config/db.js";

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(mongoClient.db()),
  trustedOrigins: [env.FRONTEND_URL],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  plugins: [
    // Agrega el campo "role" al usuario (por defecto "user") y los
    // endpoints de administración de usuarios y sesiones.
    admin({ defaultRole: "user", adminRoles: ["admin"] }),
  ],
});

export type Session = typeof auth.$Infer.Session;
