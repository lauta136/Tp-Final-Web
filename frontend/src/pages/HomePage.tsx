import { Link } from "react-router";
import { Empty, ErrorBox, Loading } from "../components/Status";
import { MatchCard } from "../features/partidos/MatchCard";
import { TablaPosiciones } from "../features/partidos/TablaPosiciones";
import { useListPartidosQuery } from "../features/partidos/partidosApi";
import { useListJugadoresQuery } from "../features/jugadores/jugadoresApi";

function UltimosResultados() {
  const { data, isLoading, error } = useListPartidosQuery({ jugado: true, limit: 3 }, { refetchOnMountOrArgChange: true });
  if (isLoading) return <Loading />;
  if (error) return <ErrorBox error={error} />;
  if (!data?.data.length) return <Empty text="Todavía no se jugaron partidos." />;
  return (
    <div className="stack">
      {data.data.map((p) => (
        <MatchCard key={p._id} partido={p} />
      ))}
    </div>
  );
}

function Goleadores() {
  const { data } = useListJugadoresQuery({ posicion: "delantero", limit: 50 }, { refetchOnMountOrArgChange: true });
  const top = [...(data?.data ?? [])].sort((a, b) => b.goles - a.goles).slice(0, 5);
  if (!top.length) return null;
  return (
    <ol className="scorers">
      {top.map((j) => (
        <li key={j._id}>
          <span>
            <strong>
              {j.nombre} {j.apellido}
            </strong>
            <span className="muted small"> · {j.equipo?.nombre}</span>
          </span>
          <span className="goals">{j.goles}</span>
        </li>
      ))}
    </ol>
  );
}

export function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <p className="eyebrow">Temporada 2026</p>
          <h1>Liga Amateur de Fútbol</h1>
          <p>Posiciones, resultados, fixture y planteles de todos los equipos, actualizados en tiempo real.</p>
          <div className="hero-actions">
            <Link to="/partidos" className="btn btn-light">
              Ver fixture
            </Link>
            <Link to="/equipos" className="btn btn-outline-light">
              Conocer los equipos
            </Link>
          </div>
        </div>
      </section>
      <section className="page home-grid">
        <div>
          <h2>Tabla de posiciones</h2>
          <TablaPosiciones />
        </div>
        <aside>
          <h2>Últimos resultados</h2>
          <UltimosResultados />
          <h2>Goleadores</h2>
          <Goleadores />
        </aside>
      </section>
    </>
  );
}
