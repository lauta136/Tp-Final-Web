import type { NextFunction, Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth.js";
import { HttpError } from "../utils/httpError.js";

/** Carga la sesión (si existe) en req.user. No bloquea la petición. */
export async function loadSession(req: Request, _res: Response, next: NextFunction) {
  const result = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (result) {
    req.user = result.user;
    req.authSession = result.session;
  }
  next();
}

/** 401 si no hay sesión iniciada. */
export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) throw new HttpError(401, "Debés iniciar sesión para realizar esta acción");
  next();
}

/** 403 si el usuario no tiene alguno de los roles indicados. */
export const requireRole =
  (...roles: string[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) throw new HttpError(401, "Debés iniciar sesión para realizar esta acción");
    if (!roles.includes(req.user.role ?? "user")) {
      throw new HttpError(403, "No tenés permisos para realizar esta acción");
    }
    next();
  };

export const requireAdmin = requireRole("admin");

export const isAdmin = (req: Request) => req.user?.role === "admin";
