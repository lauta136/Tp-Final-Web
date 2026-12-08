import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

/**
 * API base de RTK Query. Cada modelo agrega sus endpoints con injectEndpoints
 * (ver features/<modelo>/<modelo>Api.ts). credentials: "include" envía la
 * cookie de sesión en cada petición.
 */
export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: "/api", credentials: "include" }),
  tagTypes: ["Equipo", "Jugador", "Partido", "Tabla"],
  endpoints: (build) => ({
    getConfig: build.query<{ googleEnabled: boolean }, void>({ query: () => "/config" }),
  }),
});

export const { useGetConfigQuery } = api;
