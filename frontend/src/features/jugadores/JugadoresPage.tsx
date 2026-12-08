import { useState } from "react";
import { Pagination } from "../../components/Pagination";
import { Empty, ErrorBox, Loading } from "../../components/Status";
import { edad } from "../../lib/format";
import { useDebounce } from "../../lib/useDebounce";
import { useEquiposOptions } from "../equipos/equiposApi";
import { useListJugadoresQuery } from "./jugadoresApi";
import { POSICIONES, POSICION_LABEL, type Posicion } from "./types";

/** Vista pública de jugadores (solo activos). */
export function JugadoresPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [equipo, setEquipo] = useState("");
  const [posicion, setPosicion] = useState<Posicion | "">("");
  const debouncedSearch = useDebounce(search);

  const { data: equipos } = useEquiposOptions();
  const { data, isLoading, error } = useListJugadoresQuery(
    {
      page,
      limit: 12,
      search: debouncedSearch || undefined,
      equipo: equipo || undefined,
      posicion: posicion || undefined,
    },
    { refetchOnMountOrArgChange: true },
  );

  const resetPage = () => setPage(1);

  return (
    <section className="page">
      <header className="page-header">
        <h1>Jugadores</h1>
        <p className="muted">Planteles de todos los equipos de la liga.</p>
      </header>
      <div className="toolbar">
        <input
          type="search"
          placeholder="Buscar jugador…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            resetPage();
          }}
          aria-label="Buscar jugadores"
        />
        <select
          value={equipo}
          onChange={(e) => {
            setEquipo(e.target.value);
            resetPage();
          }}
          aria-label="Filtrar por equipo"
        >
          <option value="">Todos los equipos</option>
          {equipos?.data.map((e) => (
            <option key={e._id} value={e._id}>
              {e.nombre}
            </option>
          ))}
        </select>
        <select
          value={posicion}
          onChange={(e) => {
            setPosicion(e.target.value as Posicion | "");
            resetPage();
          }}
          aria-label="Filtrar por posición"
        >
          <option value="">Todas las posiciones</option>
          {POSICIONES.map((p) => (
            <option key={p} value={p}>
              {POSICION_LABEL[p]}
            </option>
          ))}
        </select>
      </div>
      {isLoading && <Loading />}
      {error && <ErrorBox error={error} />}
      {data && data.data.length === 0 && <Empty text="No se encontraron jugadores." />}
      <div className="cards cards-sm">
        {data?.data.map((j) => (
          <article key={j._id} className="card player-card">
            <span className="dorsal">{j.dorsal}</span>
            <div>
              <h3>
                {j.nombre} {j.apellido}
              </h3>
              <p className="muted small">
                {POSICION_LABEL[j.posicion]} · {j.equipo?.nombre ?? "Sin equipo"}
              </p>
              <p className="small">
                {edad(j.fechaNacimiento)} años · <strong>{j.goles}</strong> gol{j.goles === 1 ? "" : "es"}
              </p>
            </div>
          </article>
        ))}
      </div>
      {data && <Pagination {...data.pagination} onChange={setPage} />}
    </section>
  );
}
