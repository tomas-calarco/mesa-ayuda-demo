// Tickets: tipos de incidencia, mis tickets, crear, ver el detalle y dejar notas.
// Las acciones del técnico (bandeja, tomar, cambiar estado) y del supervisor se suman en los próximos pasos.
import { Router } from "express";
import { db } from "../db.js";
import { ErrorConEstado } from "../middlewares/errores.js";
import { requiereSesion } from "../middlewares/requiere-sesion.js";
import { ES_EQUIPO, INCLUIR_DETALLE, INCLUIR_LISTA, ticketParaDetalle, ticketParaLista } from "../tickets/formato.js";
import { esquemaId, esquemaNota, esquemaNuevoTicket } from "../validaciones.js";

export const rutasTickets = Router();
rutasTickets.use(requiereSesion);

// Busca un ticket y controla que el usuario lo pueda ver: el solicitante solo los suyos, el equipo todos.
// Si no lo puede ver respondemos "no existe", así no se puede averiguar qué números hay.
async function ticketVisible(idTexto, usuario, incluir = INCLUIR_DETALLE) {
  const id = esquemaId.parse(idTexto);
  const ticket = await db.ticket.findUnique({ where: { id }, include: incluir });
  if (!ticket || (!ES_EQUIPO(usuario) && ticket.solicitanteId !== usuario.id)) {
    throw new ErrorConEstado(404, "No encontramos ese ticket.");
  }
  return ticket;
}

// GET /api/tickets/tipos: los tipos de incidencia para elegir al crear
rutasTickets.get("/tipos", async (_req, res) => {
  res.json(await db.tipoIncidencia.findMany({ where: { activo: true }, orderBy: { orden: "asc" }, select: { id: true, nombre: true } }));
});

// GET /api/tickets/mios: los tickets que pedí yo (abiertos primero, después los más recientes)
rutasTickets.get("/mios", async (req, res) => {
  const tickets = await db.ticket.findMany({
    where: { solicitanteId: req.usuario.id },
    include: INCLUIR_LISTA,
    orderBy: { actualizado: "desc" },
    take: 200,
  });
  const abiertos = tickets.filter((t) => t.estado !== "resuelto");
  const cerrados = tickets.filter((t) => t.estado === "resuelto");
  res.json([...abiertos, ...cerrados].map(ticketParaLista));
});

// POST /api/tickets: crear un ticket a mi nombre
rutasTickets.post("/", async (req, res) => {
  const datos = esquemaNuevoTicket.parse(req.body);
  const tipo = await db.tipoIncidencia.findFirst({ where: { id: datos.tipoId, activo: true } });
  if (!tipo) throw new ErrorConEstado(400, "Elegí un tipo de incidencia de la lista.", [{ campo: "tipoId", mensaje: "Elegí un tipo de la lista." }]);

  const ahora = new Date();
  const ticket = await db.ticket.create({
    data: {
      ...datos,
      canal: "sistema",
      solicitanteId: req.usuario.id,
      cargadoPorId: req.usuario.id,
      creado: ahora,
      actualizado: ahora,
      eventos: { create: { autorId: req.usuario.id, tipo: "creado", detalle: "Creó el ticket", creado: ahora } },
      lecturas: { create: { usuarioId: req.usuario.id, visto: ahora } },
    },
  });
  res.status(201).json({ id: ticket.id });
});

// GET /api/tickets/:id: el detalle con notas e historial (sin notas internas para el solicitante)
rutasTickets.get("/:id", async (req, res) => {
  const ticket = await ticketVisible(req.params.id, req.usuario);
  res.json(ticketParaDetalle(ticket, req.usuario));
});

// POST /api/tickets/:id/notas: dejar una nota. Solo el equipo puede dejar notas internas.
rutasTickets.post("/:id/notas", async (req, res) => {
  const ticket = await ticketVisible(req.params.id, req.usuario, {});
  const { texto, interna } = esquemaNota.parse(req.body);
  const equipo = ES_EQUIPO(req.usuario);
  if (interna && !equipo) throw new ErrorConEstado(403, "No podés dejar notas internas.");
  if (ticket.estado === "resuelto" && !equipo) {
    throw new ErrorConEstado(409, "Este ticket ya está resuelto. Si el problema sigue, creá uno nuevo.");
  }

  const ahora = new Date();
  await db.$transaction([
    db.nota.create({ data: { ticketId: ticket.id, autorId: req.usuario.id, texto, interna, creado: ahora } }),
    // Una nota interna no es novedad para el solicitante: solo movemos "actualizado" si es pública
    ...(interna ? [] : [db.ticket.update({ where: { id: ticket.id }, data: { actualizado: ahora } })]),
  ]);
  res.status(201).json({ ok: true });
});
