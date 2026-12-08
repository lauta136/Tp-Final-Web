import { formatDateTime } from "../../lib/format";
import type { Partido } from "./types";

export function MatchCard({ partido }: { partido: Partido }) {
  const { equipoLocal, equipoVisitante, jugado, golesLocal, golesVisitante } = partido;
  return (
    <article className="card match-card">
      <div className="match-meta">
        <span>Jornada {partido.jornada}</span>
        <span>{formatDateTime(partido.fecha)}</span>
      </div>
      <div className="match-score">
        <span className="match-team">{equipoLocal?.nombre ?? "—"}</span>
        {jugado ? (
          <span className="score">
            {golesLocal} <span className="muted">-</span> {golesVisitante}
          </span>
        ) : (
          <span className="score score-pending">vs</span>
        )}
        <span className="match-team right">{equipoVisitante?.nombre ?? "—"}</span>
      </div>
      <div className="match-meta">
        <span>{partido.estadio}</span>
        <span className={`badge ${jugado ? "badge-ok" : "badge-info"}`}>{jugado ? "Finalizado" : "Programado"}</span>
      </div>
    </article>
  );
}
