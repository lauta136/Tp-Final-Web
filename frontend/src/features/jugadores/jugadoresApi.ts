import { api } from "../../store/api";
import type { Paginated } from "../../lib/types";
import type { Jugador, JugadorInput, ListJugadoresParams } from "./types";

export const jugadoresApi = api.injectEndpoints({
  endpoints: (build) => ({
    listJugadores: build.query<Paginated<Jugador>, ListJugadoresParams>({
      query: (params) => ({ url: "/jugadores", params }),
      providesTags: (result) => [
        { type: "Jugador", id: "LIST" },
        ...(result?.data.map((j) => ({ type: "Jugador" as const, id: j._id })) ?? []),
      ],
    }),
    createJugador: build.mutation<Jugador, JugadorInput>({
      query: (body) => ({ url: "/jugadores", method: "POST", body }),
      invalidatesTags: [{ type: "Jugador", id: "LIST" }],
    }),
    updateJugador: build.mutation<Jugador, { id: string; body: Partial<JugadorInput> }>({
      query: ({ id, body }) => ({ url: `/jugadores/${id}`, method: "PATCH", body }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "Jugador", id }, { type: "Jugador", id: "LIST" }],
    }),
    deleteJugador: build.mutation<void, { id: string; permanente: boolean }>({
      query: ({ id, permanente }) => ({ url: `/jugadores/${id}`, method: "DELETE", params: { permanente } }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "Jugador", id }, { type: "Jugador", id: "LIST" }],
    }),
  }),
});

export const {
  useListJugadoresQuery,
  useCreateJugadorMutation,
  useUpdateJugadorMutation,
  useDeleteJugadorMutation,
} = jugadoresApi;
