import type { Session } from "../lib/auth.js";

declare global {
  namespace Express {
    interface Request {
      /** Usuario autenticado (si existe una sesión válida). */
      user?: Session["user"];
      authSession?: Session["session"];
    }
  }
}

export {};
