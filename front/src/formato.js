// Textos y fechas para mostrar en la página
import { AppWindow, CircleHelp, KeyRound, Monitor, Printer, Wifi } from "lucide-react";

export const ESTADOS = { pendiente: "Pendiente", en_resolucion: "En resolución", resuelto: "Resuelto" };
export const PRIORIDADES = { urgente: "Urgente", alta: "Alta", media: "Media", baja: "Baja" };
export const CANALES = { sistema: "Sistema", telefono: "Llamado al interno", mensaje: "Mensaje" };

// Ayuda para elegir la prioridad
export const AYUDA_PRIORIDAD = {
  baja: "Puedo seguir trabajando, no es urgente.",
  media: "Me complica, pero puedo seguir con otras cosas.",
  alta: "No puedo hacer una parte importante de mi trabajo.",
  urgente: "No puedo trabajar o afecta a todo el sector.",
};

const ICONOS_TIPO = {
  "PC / hardware": Monitor,
  Impresora: Printer,
  "Sistema / software": AppWindow,
  "Accesos y contraseñas": KeyRound,
  "Red / internet": Wifi,
};
export const iconoDeTipo = (nombre) => ICONOS_TIPO[nombre] ?? CircleHelp;

export const numeroTicket = (id) => `#${id}`;

const ZONA = "America/Argentina/Buenos_Aires";
const fechaCorta = new Intl.DateTimeFormat("es-AR", { timeZone: ZONA, day: "numeric", month: "short" });
const hora = new Intl.DateTimeFormat("es-AR", { timeZone: ZONA, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const diaLocal = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: ZONA }).format(d); // AAAA-MM-DD

// "hace 5 min", "hace 3 h", "ayer 14:30", "12 nov 10:20"
export function haceCuanto(valor) {
  const fecha = new Date(valor);
  const ahora = new Date();
  const minutos = Math.round((ahora - fecha) / 60000);
  if (minutos < 1) return "recién";
  if (minutos < 60) return `hace ${minutos} min`;
  if (minutos < 12 * 60 && diaLocal(fecha) === diaLocal(ahora)) return `hace ${Math.round(minutos / 60)} h`;
  if (diaLocal(fecha) === diaLocal(ahora)) return `hoy ${hora.format(fecha)}`;
  const ayer = new Date(ahora.getTime() - 86400000);
  if (diaLocal(fecha) === diaLocal(ayer)) return `ayer ${hora.format(fecha)}`;
  return `${fechaCorta.format(fecha).replace(".", "")} ${hora.format(fecha)}`;
}

// Fecha completa para el atributo title / datetime
export const fechaCompleta = (valor) =>
  new Intl.DateTimeFormat("es-AR", { timeZone: ZONA, dateStyle: "long", timeStyle: "short", hourCycle: "h23" }).format(new Date(valor));
