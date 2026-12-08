import type { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { HttpError } from "../utils/httpError.js";

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({ message: `Ruta ${req.method} ${req.originalUrl} inexistente` });
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, errors: err.details });
  }
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({
      message: "Datos inválidos",
      errors: Object.values(err.errors).map((e) => ({ campo: e.path, mensaje: e.message })),
    });
  }
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: `Valor inválido para ${err.path}` });
  }
  if (typeof err === "object" && err !== null && (err as { code?: number }).code === 11000) {
    const campos = Object.keys((err as { keyValue?: object }).keyValue ?? {}).join(", ");
    return res.status(409).json({ message: `Ya existe un registro con el mismo valor en: ${campos}` });
  }
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ message: "El cuerpo de la petición no es un JSON válido" });
  }
  console.error(err);
  res.status(500).json({ message: "Error interno del servidor" });
}
