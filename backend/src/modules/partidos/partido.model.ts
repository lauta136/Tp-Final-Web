import { Schema, model, type InferSchemaType } from "mongoose";

const partidoSchema = new Schema(
  {
    equipoLocal: { type: Schema.Types.ObjectId, ref: "Equipo", required: true },
    equipoVisitante: { type: Schema.Types.ObjectId, ref: "Equipo", required: true },
    fecha: { type: Date, required: true },
    jornada: { type: Number, required: true, min: 1 },
    estadio: { type: String, required: true, trim: true, maxlength: 80 },
    /** Si el partido ya se jugó, los goles son obligatorios. */
    jugado: { type: Boolean, default: false },
    golesLocal: { type: Number, min: 0, default: null },
    golesVisitante: { type: Number, min: 0, default: null },
    /** Baja lógica: un partido inactivo (suspendido) no cuenta para la tabla ni se muestra. */
    activo: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false },
);

export type Partido = InferSchemaType<typeof partidoSchema>;
export const PartidoModel = model("Partido", partidoSchema, "partidos");
