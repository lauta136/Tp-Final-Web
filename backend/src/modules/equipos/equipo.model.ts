import { Schema, model, type InferSchemaType } from "mongoose";

const equipoSchema = new Schema(
  {
    nombre: { type: String, required: true, trim: true, unique: true, maxlength: 60 },
    ciudad: { type: String, required: true, trim: true, maxlength: 60 },
    fechaFundacion: { type: Date, required: true },
    cantidadSocios: { type: Number, required: true, min: 0 },
    colores: { type: String, trim: true, maxlength: 60, default: "" },
    /** Baja lógica: los equipos inactivos no se muestran en la vista pública. */
    activo: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false },
);

export type Equipo = InferSchemaType<typeof equipoSchema>;
export const EquipoModel = model("Equipo", equipoSchema, "equipos");
