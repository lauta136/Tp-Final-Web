import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { signIn, useSession } from "../../lib/authClient";
import { Field } from "../../components/Field";
import { GoogleButton } from "./GoogleButton";
import { authErrorMessage, loginSchema, type LoginValues } from "./authSchemas";

export function LoginPage() {
  const { data: session } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  if (session) return <Navigate to={from} replace />;

  const onSubmit = async (values: LoginValues) => {
    setServerError(null);
    const { error } = await signIn.email(values);
    if (error) return setServerError(authErrorMessage(error));
    navigate(from, { replace: true });
  };

  return (
    <section className="page auth-page">
      <div className="card auth-card">
        <h1>Iniciar sesión</h1>
        <p className="muted">Ingresá con tu cuenta para continuar.</p>
        {serverError && (
          <p className="alert alert-error" role="alert">
            {serverError}
          </p>
        )}
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Field label="Email" htmlFor="email" error={errors.email}>
            <input id="email" type="email" autoComplete="email" {...register("email")} />
          </Field>
          <Field label="Contraseña" htmlFor="password" error={errors.password}>
            <input id="password" type="password" autoComplete="current-password" {...register("password")} />
          </Field>
          <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
            {isSubmitting ? "Ingresando…" : "Ingresar"}
          </button>
        </form>
        <GoogleButton />
        <p className="auth-switch">
          ¿No tenés cuenta? <Link to="/registro">Registrate</Link>
        </p>
      </div>
    </section>
  );
}
