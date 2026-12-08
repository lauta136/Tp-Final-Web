import { api } from "../../store/api";
import type { ListParams, Paginated } from "../../lib/types";
import type { Equipo, EquipoInput } from "./types";

/**
 * Endpoints de equipos. Las mutaciones invalidan también jugadores, partidos y
 * la tabla, porque esas vistas muestran datos del equipo (nombre, colores, estado).
 */
export const equiposApi = api.injectEndpoints({
  endpoints: (build) => ({
    listEquipos: build.query<Paginated<Equipo>, ListParams>({
      query: (params) => ({ url: "/equipos", params }),
      providesTags: (result) => [
        { type: "Equipo", id: "LIST" },
        ...(result?.data.map((e) => ({ type: "Equipo" as const, id: e._id })) ?? []),
      ],
    }),
    createEquipo: build.mutation<Equipo, EquipoInput>({
      query: (body) => ({ url: "/equipos", method: "POST", body }),
      invalidatesTags: [{ type: "Equipo", id: "LIST" }, "Tabla"],
    }),
    updateEquipo: build.mutation<Equipo, { id: string; body: Partial<EquipoInput> }>({
      query: ({ id, body }) => ({ url: `/equipos/${id}`, method: "PATCH", body }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "Equipo", id }, { type: "Equipo", id: "LIST" }, "Jugador", "Partido", "Tabla"],
    }),
    deleteEquipo: build.mutation<void, { id: string; permanente: boolean }>({
      query: ({ id, permanente }) => ({ url: `/equipos/${id}`, method: "DELETE", params: { permanente } }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "Equipo", id }, { type: "Equipo", id: "LIST" }, "Jugador", "Partido", "Tabla"],
    }),
  }),
});

export const { useListEquiposQuery, useCreateEquipoMutation, useUpdateEquipoMutation, useDeleteEquipoMutation } =
  equiposApi;

/** Equipos activos para los <select> de otros formularios. */
export const useEquiposOptions = () => useListEquiposQuery({ limit: 100 });
