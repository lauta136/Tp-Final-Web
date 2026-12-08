import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <section className="page narrow center">
      <h1>Página no encontrada</h1>
      <p className="muted">La dirección que buscás no existe.</p>
      <Link to="/" className="btn btn-primary">
        Volver al inicio
      </Link>
    </section>
  );
}
