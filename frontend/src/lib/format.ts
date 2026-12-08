/** Fechas "de calendario" (sin hora): se guardan a las 00:00 UTC. */
export const formatDate = (iso: string) => new Date(iso).toLocaleDateString("es-AR", { timeZone: "UTC" });

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("es-AR", { dateStyle: "medium", timeStyle: "short" });

/** ISO → valor para <input type="date">. */
export const toDateInput = (iso: string) => iso.slice(0, 10);

/** ISO → valor para <input type="datetime-local"> en hora local. */
export const toDateTimeInput = (iso: string) => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const edad = (iso: string) => {
  const nac = new Date(iso);
  const hoy = new Date();
  let anios = hoy.getUTCFullYear() - nac.getUTCFullYear();
  const m = hoy.getUTCMonth() - nac.getUTCMonth();
  if (m < 0 || (m === 0 && hoy.getUTCDate() < nac.getUTCDate())) anios--;
  return anios;
};
