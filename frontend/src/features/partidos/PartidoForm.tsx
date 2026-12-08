import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field } from "../../components/Field";
import { applyServerErrors } from "../../lib/errors";
import { toDateTimeInput } from "../../lib/format";
import { useEquiposOptions } from "../equipos/equiposApi";
import { useCreatePartidoMutation, useUpdatePartidoMutation } from "./partidosApi";
import { partidoFormSchema, type PartidoFormValues } from "./partidoSchema";
import type { Partido, PartidoInput } from "./types";

interface Props {
  partido?: Partido;
  onDone: () => void;
  onCancel: () => void;
}

/** Campo numérico opcional: vacío → undefined (en lugar de NaN). */
const optionalNumber = (v: string) => (v === "" ? undefined : Number(v));

export function PartidoForm({ partido, onDone, onCancel }: Props) {
  const { data: equipos } = useEquiposOptions();
  const [createPartido] = useCreatePartidoMutation();
  const [updatePartido] = useUpdatePartidoMutation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PartidoFormValues>({
    resolver: zodResolver(partidoFormSchema),
    defaultValues: partido
      ? {
          equipoLocal: partido.equipoLocal?._id ?? "",
          equipoVisitante: partido.equipoVisitante?._id ?? "",
          fecha: toDateTimeInput(partido.fecha),
          jornada: partido.jornada,
          estadio: partido.estadio,
          jugado: partido.jugado,
          golesLocal: partido.golesLocal ?? undefined,
          golesVisitante: partido.golesVisitante ?? undefined,
        }
      : { equipoLocal: "", equipoVisitante: "", fecha: "", estadio: "", jugado: false },
  });
  const jugado = watch("jugado");

  const onSubmit = async (values: PartidoFormValues) => {
    setServerError(null);
    const body: PartidoInput = {
      ...values,
      fecha: new Date(values.fecha).toISOString(),
      golesLocal: values.jugado ? (values.golesLocal ?? null) : null,
      golesVisitante: values.jugado ? (values.golesVisitante ?? null) : null,
    };
    try {
      if (partido) await updatePartido({ id: partido._id, body }).unwrap();
      else await createPartido(body).unwrap();
      onDone();
    } catch (error) {
      setServerError(applyServerErrors(error, setError));
    }
  };

  const opcionesEquipos = equipos?.data.map((e) => (
    <option key={e._id} value={e._id}>
      {e.nombre}
    </option>
  ));

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {serverError && <p className="alert alert-error">{serverError}</p>}
      <div className="grid-2">
        <Field label="Equipo local" htmlFor="equipoLocal" error={errors.equipoLocal}>
          <select id="equipoLocal" {...register("equipoLocal")}>
            <option value="">Seleccioná…</option>
            {opcionesEquipos}
          </select>
        </Field>
        <Field label="Equipo visitante" htmlFor="equipoVisitante" error={errors.equipoVisitante}>
          <select id="equipoVisitante" {...register("equipoVisitante")}>
            <option value="">Seleccioná…</option>
            {opcionesEquipos}
          </select>
        </Field>
      </div>
      <div className="grid-3">
        <Field label="Fecha y hora" htmlFor="fecha" error={errors.fecha}>
          <input id="fecha" type="datetime-local" {...register("fecha")} />
        </Field>
        <Field label="Jornada" htmlFor="jornada" error={errors.jornada}>
          <input id="jornada" type="number" min={1} {...register("jornada", { valueAsNumber: true })} />
        </Field>
        <Field label="Estadio" htmlFor="estadio" error={errors.estadio}>
          <input id="estadio" {...register("estadio")} />
        </Field>
      </div>
      <label className="checkbox">
        <input type="checkbox" {...register("jugado")} /> El partido ya se jugó (cargar resultado)
      </label>
      {jugado && (
        <div className="grid-2">
          <Field label="Goles local" htmlFor="golesLocal" error={errors.golesLocal}>
            <input id="golesLocal" type="number" min={0} {...register("golesLocal", { setValueAs: optionalNumber })} />
          </Field>
          <Field label="Goles visitante" htmlFor="golesVisitante" error={errors.golesVisitante}>
            <input id="golesVisitante" type="number" min={0} {...register("golesVisitante", { setValueAs: optionalNumber })} />
          </Field>
        </div>
      )}
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? "Guardando…" : partido ? "Guardar cambios" : "Crear partido"}
        </button>
      </div>
    </form>
  );
}
