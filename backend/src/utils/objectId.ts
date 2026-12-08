import { isValidObjectId } from "mongoose";
import { z } from "zod";

export const objectIdSchema = (campo: string) =>
  z.string({ error: `${campo} es obligatorio` }).refine(isValidObjectId, `${campo} no es un identificador válido`);

export { isValidObjectId };
