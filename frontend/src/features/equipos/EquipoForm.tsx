import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field } from "../../components/Field";
import { applyServerErrors } from "../../lib/errors";
import { toDateInput } from "../../lib/format";
import { useCreateEquipoMutation, useUpdateEquipoMutation } from "./equiposApi";
import { equipoFormSchema, type EquipoFormValues } from "./equipoSchema";
import type { Equipo } from "./types";

interface Props {
  equipo?: Equipo;
  onDone: () => void;
  onCancel: () => void;
}

export function EquipoForm({ equipo, onDone, onCancel }: Props) {
  const [createEquipo] = useCreateEquipoMutation();
  const [updateEquipo] = useUpdateEquipoMutation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EquipoFormValues>({
    resolver: zodResolver(equipoFormSchema),
    defaultValues: equipo
      ? {
          nombre: equipo.nombre,
          ciudad: equipo.ciudad,
          fechaFundacion: toDateInput(equipo.fechaFundacion),
          cantidadSocios: equipo.cantidadSocios,
          colores: equipo.colores ?? "",
        }
      : { nombre: "", ciudad: "", fechaFundacion: "", colores: "" },
  });

  const onSubmit = async (values: EquipoFormValues) => {
    setServerError(null);
    try {
      if (equipo) await updateEquipo({ id: equipo._id, body: values }).unwrap();
      else await createEquipo(values).unwrap();
      onDone();
    } catch (error) {
      setServerError(applyServerErrors(error, setError));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {serverError && <p className="alert alert-error">{serverError}</p>}
      <Field label="Nombre" htmlFor="nombre" error={errors.nombre}>
        <input id="nombre" {...register("nombre")} />
      </Field>
      <div className="grid-2">
        <Field label="Ciudad" htmlFor="ciudad" error={errors.ciudad}>
          <input id="ciudad" {...register("ciudad")} />
        </Field>
        <Field label="Colores" htmlFor="colores" error={errors.colores} hint="Opcional">
          <input id="colores" {...register("colores")} />
        </Field>
      </div>
      <div className="grid-2">
        <Field label="Fecha de fundación" htmlFor="fechaFundacion" error={errors.fechaFundacion}>
          <input id="fechaFundacion" type="date" {...register("fechaFundacion")} />
        </Field>
        <Field label="Cantidad de socios" htmlFor="cantidadSocios" error={errors.cantidadSocios}>
          <input id="cantidadSocios" type="number" min={0} {...register("cantidadSocios", { valueAsNumber: true })} />
        </Field>
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? "Guardando…" : equipo ? "Guardar cambios" : "Crear equipo"}
        </button>
      </div>
    </form>
  );
}
