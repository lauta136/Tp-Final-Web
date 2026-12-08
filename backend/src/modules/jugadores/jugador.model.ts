import { Schema, model, type InferSchemaType } from "mongoose";

export const POSICIONES = ["arquero", "defensor", "mediocampista", "delantero"] as const;

const jugadorSchema = new Schema(
  {
    nombre: { type: String, required: true, trim: true, maxlength: 50 },
    apellido: { type: String, required: true, trim: true, maxlength: 50 },
    fechaNacimiento: { type: Date, required: true },
    dorsal: { type: Number, required: true, min: 1, max: 99 },
    posicion: { type: String, required: true, enum: POSICIONES },
    goles: { type: Number, default: 0, min: 0 },
    equipo: { type: Schema.Types.ObjectId, ref: "Equipo", required: true },
    /** Baja lógica: los jugadores inactivos no se muestran en la vista pública. */
    activo: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false },
);

export type Jugador = InferSchemaType<typeof jugadorSchema>;
export const JugadorModel = model("Jugador", jugadorSchema, "jugadores");
