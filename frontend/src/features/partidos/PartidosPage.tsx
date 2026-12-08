import { useState } from "react";
import { Pagination } from "../../components/Pagination";
import { Empty, ErrorBox, Loading } from "../../components/Status";
import { useEquiposOptions } from "../equipos/equiposApi";
import { MatchCard } from "./MatchCard";
import { useListPartidosQuery } from "./partidosApi";

type Filtro = "todos" | "jugados" | "programados";

/** Vista pública de partidos: fixture y resultados. */
export function PartidosPage() {
  const [page, setPage] = useState(1);
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [equipo, setEquipo] = useState("");
  const { data: equipos } = useEquiposOptions();
  const { data, isLoading, error } = useListPartidosQuery(
    {
      page,
      limit: 8,
      equipo: equipo || undefined,
      jugado: filtro === "todos" ? undefined : filtro === "jugados",
    },
    { refetchOnMountOrArgChange: true },
  );

  return (
    <section className="page">
      <header className="page-header">
        <h1>Partidos</h1>
        <p className="muted">Fixture y resultados del torneo.</p>
      </header>
      <div className="toolbar">
        <div className="segmented" role="group" aria-label="Estado del partido">
          {(["todos", "jugados", "programados"] as const).map((f) => (
            <button
              key={f}
              type="button"
              className={filtro === f ? "active" : ""}
              onClick={() => {
                setFiltro(f);
                setPage(1);
              }}
            >
              {f[0].toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <select
          value={equipo}
          onChange={(e) => {
            setEquipo(e.target.value);
            setPage(1);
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
      </div>
      {isLoading && <Loading />}
      {error && <ErrorBox error={error} />}
      {data && data.data.length === 0 && <Empty text="No hay partidos para mostrar." />}
      <div className="cards cards-matches">
        {data?.data.map((p) => <MatchCard key={p._id} partido={p} />)}
      </div>
      {data && <Pagination {...data.pagination} onChange={setPage} />}
    </section>
  );
}
