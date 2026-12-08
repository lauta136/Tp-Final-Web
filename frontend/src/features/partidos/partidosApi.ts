import { api } from "../../store/api";
import type { Paginated } from "../../lib/types";
import type { FilaTabla, ListPartidosParams, Partido, PartidoInput } from "./types";

/** Toda mutación de partidos invalida la tabla de posiciones. */
export const partidosApi = api.injectEndpoints({
  endpoints: (build) => ({
    listPartidos: build.query<Paginated<Partido>, ListPartidosParams>({
      query: (params) => ({ url: "/partidos", params }),
      providesTags: (result) => [
        { type: "Partido", id: "LIST" },
        ...(result?.data.map((p) => ({ type: "Partido" as const, id: p._id })) ?? []),
      ],
    }),
    getTabla: build.query<FilaTabla[], void>({
      query: () => "/partidos/tabla",
      providesTags: ["Tabla"],
    }),
    createPartido: build.mutation<Partido, PartidoInput>({
      query: (body) => ({ url: "/partidos", method: "POST", body }),
      invalidatesTags: [{ type: "Partido", id: "LIST" }, "Tabla"],
    }),
    updatePartido: build.mutation<Partido, { id: string; body: Partial<PartidoInput> }>({
      query: ({ id, body }) => ({ url: `/partidos/${id}`, method: "PATCH", body }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "Partido", id }, { type: "Partido", id: "LIST" }, "Tabla"],
    }),
    deletePartido: build.mutation<void, { id: string; permanente: boolean }>({
      query: ({ id, permanente }) => ({ url: `/partidos/${id}`, method: "DELETE", params: { permanente } }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "Partido", id }, { type: "Partido", id: "LIST" }, "Tabla"],
    }),
  }),
});

export const {
  useListPartidosQuery,
  useGetTablaQuery,
  useCreatePartidoMutation,
  useUpdatePartidoMutation,
  useDeletePartidoMutation,
} = partidosApi;
