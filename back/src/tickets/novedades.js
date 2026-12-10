// Contador de novedades (sin tiempo real: se calcula cada vez que la página lo pide).
// Un ticket tiene novedad para alguien cuando se movió (nota pública, cambio de estado, asignación…)
// después de la última vez que esa persona lo vio. Cuando alguien hace un cambio, lo marcamos como visto
// para esa persona, así lo que hace uno mismo nunca cuenta como novedad.
import { db } from "../db.js";
import { ES_EQUIPO } from "./formato.js";

// Qué tickets le importan a cada uno:
// - solicitante: los suyos (también cuando se resuelven)
// - técnico y supervisor: los abiertos que tienen asignados y los que nadie tomó todavía
export function ticketsQueLeImportan(usuario) {
  if (!ES_EQUIPO(usuario)) return { solicitanteId: usuario.id };
  return { estado: { not: "resuelto" }, OR: [{ tecnicoId: usuario.id }, { tecnicoId: null }] };
}

// Para sumar a un findMany: trae solo la lectura de esta persona
export const lecturaDe = (usuarioId) => ({ lecturas: { where: { usuarioId }, select: { visto: true } } });

// ¿Este ticket (traído con lecturaDe) tiene algo que la persona no vio?
export function tieneNovedad(ticket) {
  const visto = ticket.lecturas?.[0]?.visto;
  return !visto || ticket.actualizado > visto;
}

export async function contarNovedades(usuario) {
  const tickets = await db.ticket.findMany({
    where: ticketsQueLeImportan(usuario),
    select: { id: true, actualizado: true, ...lecturaDe(usuario.id) },
  });
  return tickets.filter(tieneNovedad).length;
}

export function marcarVisto(usuarioId, ticketId, visto = new Date()) {
  return db.lectura.upsert({
    where: { usuarioId_ticketId: { usuarioId, ticketId } },
    update: { visto },
    create: { usuarioId, ticketId, visto },
  });
}
