import mongoose from "mongoose";
import { MongoClient } from "mongodb";
import { env } from "./env.js";

/** Cliente nativo usado por el adaptador de Better Auth. */
export const mongoClient = new MongoClient(env.MONGODB_URI);

/** Conecta Mongoose (modelos de dominio) y el cliente nativo (autenticación). */
export async function connectDatabase(): Promise<void> {
  await Promise.all([mongoose.connect(env.MONGODB_URI), mongoClient.connect()]);
  console.log("Conectado a MongoDB");
}

export async function disconnectDatabase(): Promise<void> {
  await Promise.all([mongoose.disconnect(), mongoClient.close()]);
}
