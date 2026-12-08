import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, Navigate, useNavigate } from "react-router";
import { signUp, useSession } from "../../lib/authClient";
import { Field } from "../../components/Field";
import { GoogleButton } from "./GoogleButton";
import { authErrorMessage, registerSchema, type RegisterValues } from "./authSchemas";

export function RegisterPage() {
  const { data: session } = useSession();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  if (session) return <Navigate to="/" replace />;

  const onSubmit = async ({ name, email, password }: RegisterValues) => {
    setServerError(null);
    const { error } = await signUp.email({ name, email, password });
    if (error) return setServerError(authErrorMessage(error));
    navigate("/", { replace: true });
  };

  return (
    <section className="page auth-page">
      <div className="card auth-card">
        <h1>Crear cuenta</h1>
        <p className="muted">Registrate para seguir a la liga.</p>
        {serverError && (
          <p className="alert alert-error" role="alert">
            {serverError}
          </p>
        )}
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Field label="Nombre" htmlFor="name" error={errors.name}>
            <input id="name" autoComplete="name" {...register("name")} />
          </Field>
          <Field label="Email" htmlFor="email" error={errors.email}>
            <input id="email" type="email" autoComplete="email" {...register("email")} />
          </Field>
          <Field label="Contraseña" htmlFor="password" error={errors.password} hint="Mínimo 8 caracteres">
            <input id="password" type="password" autoComplete="new-password" {...register("password")} />
          </Field>
          <Field label="Repetir contraseña" htmlFor="confirmPassword" error={errors.confirmPassword}>
            <input id="confirmPassword" type="password" autoComplete="new-password" {...register("confirmPassword")} />
          </Field>
          <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
            {isSubmitting ? "Creando cuenta…" : "Registrarme"}
          </button>
        </form>
        <GoogleButton />
        <p className="auth-switch">
          ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
        </p>
      </div>
    </section>
  );
}
