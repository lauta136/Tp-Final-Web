import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field } from "../../components/Field";
import { applyServerErrors } from "../../lib/errors";
import { toDateInput } from "../../lib/format";
import { useEquiposOptions } from "../equipos/equiposApi";
import { useCreateJugadorMutation, useUpdateJugadorMutation } from "./jugadoresApi";
import { jugadorFormSchema, type JugadorFormValues } from "./jugadorSchema";
import { POSICIONES, POSICION_LABEL, type Jugador } from "./types";

interface Props {
  jugador?: Jugador;
  onDone: () => void;
  onCancel: () => void;
}

export function JugadorForm({ jugador, onDone, onCancel }: Props) {
  const { data: equipos } = useEquiposOptions();
  const [createJugador] = useCreateJugadorMutation();
  const [updateJugador] = useUpdateJugadorMutation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<JugadorFormValues>({
    resolver: zodResolver(jugadorFormSchema),
    defaultValues: jugador
      ? {
          nombre: jugador.nombre,
          apellido: jugador.apellido,
          fechaNacimiento: toDateInput(jugador.fechaNacimiento),
          dorsal: jugador.dorsal,
          posicion: jugador.posicion,
          goles: jugador.goles,
          equipo: jugador.equipo?._id ?? "",
        }
      : { nombre: "", apellido: "", fechaNacimiento: "", goles: 0, equipo: "" },
  });

  const onSubmit = async (values: JugadorFormValues) => {
    setServerError(null);
    try {
      if (jugador) await updateJugador({ id: jugador._id, body: values }).unwrap();
      else await createJugador(values).unwrap();
      onDone();
    } catch (error) {
      setServerError(applyServerErrors(error, setError));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {serverError && <p className="alert alert-error">{serverError}</p>}
      <div className="grid-2">
        <Field label="Nombre" htmlFor="nombre" error={errors.nombre}>
          <input id="nombre" {...register("nombre")} />
        </Field>
        <Field label="Apellido" htmlFor="apellido" error={errors.apellido}>
          <input id="apellido" {...register("apellido")} />
        </Field>
      </div>
      <div className="grid-2">
        <Field label="Equipo" htmlFor="equipo" error={errors.equipo}>
          <select id="equipo" {...register("equipo")}>
            <option value="">Seleccioná…</option>
            {equipos?.data.map((e) => (
              <option key={e._id} value={e._id}>
                {e.nombre}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Posición" htmlFor="posicion" error={errors.posicion}>
          <select id="posicion" {...register("posicion")}>
            <option value="">Seleccioná…</option>
            {POSICIONES.map((p) => (
              <option key={p} value={p}>
                {POSICION_LABEL[p]}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="grid-3">
        <Field label="Fecha de nacimiento" htmlFor="fechaNacimiento" error={errors.fechaNacimiento}>
          <input id="fechaNacimiento" type="date" {...register("fechaNacimiento")} />
        </Field>
        <Field label="Dorsal" htmlFor="dorsal" error={errors.dorsal}>
          <input id="dorsal" type="number" min={1} max={99} {...register("dorsal", { valueAsNumber: true })} />
        </Field>
        <Field label="Goles" htmlFor="goles" error={errors.goles}>
          <input id="goles" type="number" min={0} {...register("goles", { valueAsNumber: true })} />
        </Field>
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? "Guardando…" : jugador ? "Guardar cambios" : "Crear jugador"}
        </button>
      </div>
    </form>
  );
}
