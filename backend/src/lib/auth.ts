import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { admin } from "better-auth/plugins";
import { env } from "../config/env.js";
import { mongoClient } from "../config/db.js";

const googleEnabled = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(mongoClient.db()),
  trustedOrigins: [env.FRONTEND_URL],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  socialProviders: googleEnabled
    ? {
        google: {
          clientId: env.GOOGLE_CLIENT_ID!,
          clientSecret: env.GOOGLE_CLIENT_SECRET!,
        },
      }
    : {},
  plugins: [
    // Agrega el campo "role" al usuario (por defecto "user") y los
    // endpoints de administración de usuarios y sesiones.
    admin({ defaultRole: "user", adminRoles: ["admin"] }),
  ],
});

export const isGoogleEnabled = googleEnabled;
export type Session = typeof auth.$Infer.Session;
