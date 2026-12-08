import { Link } from "react-router";

/** Política de privacidad (requerida por Google para el inicio de sesión con Google). */
export function PrivacidadPage() {
  return (
    <section className="page prose">
      <header className="page-header">
        <h1>Política de privacidad</h1>
        <p className="muted">Última actualización: diciembre de 2026.</p>
      </header>

      <p>
        Liga Amateur es un trabajo práctico de la materia Metodologías y Desarrollos Web (UAI). Esta página explica
        qué datos guarda el sitio, para qué los usa y cómo pedir que se borren.
      </p>

      <h2>Qué datos guardamos</h2>
      <ul>
        <li>
          <strong>Datos de tu cuenta:</strong> nombre, email y rol (<code>user</code> o <code>admin</code>). Si te
          registrás con email y contraseña, la contraseña se guarda cifrada (nunca en texto plano).
        </li>
        <li>
          <strong>Si ingresás con Google:</strong> el nombre, el email y la foto de perfil que Google comparte al
          iniciar sesión, y el identificador de tu cuenta de Google. No accedemos a ningún otro dato de tu cuenta de
          Google.
        </li>
        <li>
          <strong>Sesiones:</strong> mientras tenés la sesión iniciada guardamos la fecha de inicio y vencimiento, la
          dirección IP y el navegador desde el que ingresaste. Los administradores pueden ver y cerrar sesiones activas.
        </li>
      </ul>

      <h2>Para qué los usamos</h2>
      <p>
        Solo para identificarte al iniciar sesión y controlar los permisos dentro del sitio. No los usamos con fines
        publicitarios, no los vendemos ni los compartimos con terceros.
      </p>

      <h2>Cookies</h2>
      <p>
        Usamos únicamente la cookie de sesión necesaria para mantenerte conectado. No usamos cookies de análisis ni de
        publicidad.
      </p>

      <h2>Dónde se guardan</h2>
      <p>
        En una base de datos MongoDB Atlas. El sitio se sirve desde Vercel y la API desde Render, que procesan los
        datos solo para prestar ese servicio.
      </p>

      <h2>Borrar tus datos</h2>
      <p>
        Podés pedir que borremos tu cuenta y tus sesiones abriendo un issue en el{" "}
        <a href="https://github.com/lauta136/Tp-Final-Web/issues" target="_blank" rel="noreferrer">
          repositorio del proyecto
        </a>
        . También podés revocar el acceso de Liga Amateur desde la configuración de tu cuenta de Google.
      </p>

      <p>
        <Link to="/">Volver al inicio</Link>
      </p>
    </section>
  );
}
