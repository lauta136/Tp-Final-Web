import { Empty, ErrorBox, Loading } from "../../components/Status";
import { useGetTablaQuery } from "./partidosApi";

export function TablaPosiciones() {
  const { data, isLoading, error } = useGetTablaQuery(undefined, { refetchOnMountOrArgChange: true });

  if (isLoading) return <Loading />;
  if (error) return <ErrorBox error={error} />;
  if (!data?.length) return <Empty text="Todavía no hay equipos en la liga." />;

  return (
    <div className="table-wrap">
      <table className="table standings">
        <thead>
          <tr>
            <th className="num">Pos</th>
            <th>Equipo</th>
            <th className="num" title="Partidos jugados">PJ</th>
            <th className="num" title="Ganados">G</th>
            <th className="num" title="Empatados">E</th>
            <th className="num" title="Perdidos">P</th>
            <th className="num" title="Goles a favor">GF</th>
            <th className="num" title="Goles en contra">GC</th>
            <th className="num" title="Diferencia de gol">DG</th>
            <th className="num">Pts</th>
          </tr>
        </thead>
        <tbody>
          {data.map((f, i) => (
            <tr key={f.equipoId}>
              <td className="num">
                <span className={`pos ${i === 0 ? "pos-1" : ""}`}>{i + 1}</span>
              </td>
              <td>
                <strong>{f.nombre}</strong>
              </td>
              <td className="num">{f.pj}</td>
              <td className="num">{f.pg}</td>
              <td className="num">{f.pe}</td>
              <td className="num">{f.pp}</td>
              <td className="num">{f.gf}</td>
              <td className="num">{f.gc}</td>
              <td className="num">{f.dg > 0 ? `+${f.dg}` : f.dg}</td>
              <td className="num">
                <strong>{f.pts}</strong>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
