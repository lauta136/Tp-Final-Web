import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { HttpError } from "../utils/httpError.js";

/**
 * Valida req.body contra un esquema Zod. Si es válido, reemplaza el body por
 * los datos parseados (con tipos convertidos); si no, responde 400.
 */
export const validateBody =
  (schema: ZodType) => (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      throw new HttpError(
        400,
        "Datos inválidos",
        result.error.issues.map((i) => ({ campo: i.path.join(".") || "body", mensaje: i.message })),
      );
    }
    req.body = result.data;
    next();
  };

/** Valida req.query. Express 5 no permite reasignarlo, así que se guarda en res.locals.query. */
export const validateQuery =
  (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      throw new HttpError(
        400,
        "Parámetros de consulta inválidos",
        result.error.issues.map((i) => ({ campo: i.path.join("."), mensaje: i.message })),
      );
    }
    res.locals.query = result.data;
    next();
  };
