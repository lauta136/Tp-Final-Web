import { useState } from "react";
import { Pagination } from "../../components/Pagination";
import { Empty, ErrorBox, Loading } from "../../components/Status";
import { useDebounce } from "../../lib/useDebounce";
import { useListEquiposQuery } from "./equiposApi";

/** Vista pública de equipos (solo activos). */
export function EquiposPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const { data, isLoading, error } = useListEquiposQuery(
    { page, limit: 9, search: debouncedSearch || undefined },
    { refetchOnMountOrArgChange: true },
  );

  return (
    <section className="page">
      <header className="page-header">
        <h1>Equipos</h1>
        <p className="muted">Los clubes que disputan el torneo de esta temporada.</p>
      </header>
      <div className="toolbar">
        <input
          type="search"
          placeholder="Buscar por nombre o ciudad…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          aria-label="Buscar equipos"
        />
      </div>
      {isLoading && <Loading />}
      {error && <ErrorBox error={error} />}
      {data && data.data.length === 0 && <Empty text="No se encontraron equipos." />}
      <div className="cards">
        {data?.data.map((e) => (
          <article key={e._id} className="card team-card">
            <div className="team-crest" aria-hidden="true">
              {e.nombre
                .split(" ")
                .filter((w) => w.length > 2)
                .slice(0, 2)
                .map((w) => w[0])
                .join("")}
            </div>
            <div>
              <h3>{e.nombre}</h3>
              <p className="muted">{e.ciudad}</p>
              <dl className="facts">
                <div>
                  <dt>Fundado</dt>
                  <dd>{new Date(e.fechaFundacion).getUTCFullYear()}</dd>
                </div>
                <div>
                  <dt>Socios</dt>
                  <dd>{e.cantidadSocios}</dd>
                </div>
                {e.colores && (
                  <div>
                    <dt>Colores</dt>
                    <dd>{e.colores}</dd>
                  </div>
                )}
              </dl>
            </div>
          </article>
        ))}
      </div>
      {data && <Pagination {...data.pagination} onChange={setPage} />}
    </section>
  );
}
