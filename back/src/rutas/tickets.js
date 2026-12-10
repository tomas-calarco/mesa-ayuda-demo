// Tickets: tipos de incidencia, mis tickets, bandeja del equipo, crear (a mi nombre o en nombre de otro),
// detalle, notas y las acciones del técnico (tomar, cambiar estado y prioridad).
import { Router } from "express";
import { db } from "../db.js";
import { ErrorConEstado } from "../middlewares/errores.js";
import { requiereRol, requiereSesion } from "../middlewares/requiere-sesion.js";
import { limitarEscrituras } from "../seguridad/limite-intentos.js";
import { contarNovedades, lecturaDe, marcarVisto, tieneNovedad } from "../tickets/novedades.js";
import { ES_EQUIPO, INCLUIR_DETALLE, INCLUIR_LISTA, ticketParaDetalle, ticketParaLista } from "../tickets/formato.js";
import {
  esquemaAsignar, esquemaBandeja, esquemaCambioEstado, esquemaCambioPrioridad, esquemaEnNombreDe, esquemaId, esquemaNota, esquemaNuevoTicket,
} from "../validaciones.js";

export const rutasTickets = Router();
rutasTickets.use(requiereSesion);
const soloEquipo = requiereRol("tecnico", "supervisor");

const NOMBRE_ESTADO = { pendiente: "Pendiente", en_resolucion: "En resolución", resuelto: "Resuelto" };
const NOMBRE_PRIORIDAD = { baja: "Baja", media: "Media", alta: "Alta", urgente: "Urgente" };
const CANAL = { telefono: "llamó al interno", mensaje: "escribió por mensaje" };
const ORDEN_PRIORIDAD = { urgente: 0, alta: 1, media: 2, baja: 3 };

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

// El técnico solo cambia los tickets que tiene él; el supervisor, cualquiera
function puedeModificar(ticket, usuario) {
  return usuario.rol === "supervisor" || ticket.tecnicoId === usuario.id;
}

// ---------- Datos para los formularios ----------

// GET /api/tickets/tipos: los tipos de incidencia para elegir al crear
rutasTickets.get("/tipos", async (_req, res) => {
  res.json(await db.tipoIncidencia.findMany({ where: { activo: true }, orderBy: { orden: "asc" }, select: { id: true, nombre: true } }));
});

// GET /api/tickets/personas: a nombre de quién puede cargar un ticket el equipo
rutasTickets.get("/personas", soloEquipo, async (_req, res) => {
  res.json(await db.usuario.findMany({ where: { activo: true }, orderBy: { nombre: "asc" }, select: { id: true, nombre: true, area: true } }));
});

// GET /api/tickets/tecnicos: a quién se le puede asignar un ticket
rutasTickets.get("/tecnicos", soloEquipo, async (_req, res) => {
  res.json(
    await db.usuario.findMany({
      where: { activo: true, rol: { in: ["tecnico", "supervisor"] } },
      orderBy: { nombre: "asc" },
      select: { id: true, nombre: true, rol: true },
    }),
  );
});

// ---------- Listas ----------

// GET /api/tickets/novedades: cuántos tickets se movieron desde la última vez que los vi (para el menú)
rutasTickets.get("/novedades", async (req, res) => {
  res.json({ cantidad: await contarNovedades(req.usuario) });
});

// GET /api/tickets/mios: los tickets que pedí yo (abiertos primero, después los más recientes)
rutasTickets.get("/mios", async (req, res) => {
  const tickets = await db.ticket.findMany({
    where: { solicitanteId: req.usuario.id },
    include: { ...INCLUIR_LISTA, ...lecturaDe(req.usuario.id) },
    orderBy: { actualizado: "desc" },
    take: 200,
  });
  const abiertos = tickets.filter((t) => t.estado !== "resuelto");
  const cerrados = tickets.filter((t) => t.estado === "resuelto");
  res.json([...abiertos, ...cerrados].map((t) => ({ ...ticketParaLista(t), novedad: tieneNovedad(t) })));
});

// GET /api/tickets/bandeja?vista=&tipo=&prioridad=&q=: la bandeja del equipo, con la cantidad de cada vista
rutasTickets.get("/bandeja", soloEquipo, async (req, res) => {
  const { vista, tipo, prioridad, q } = esquemaBandeja.parse(req.query);
  const yo = req.usuario.id;
  const VISTAS = {
    sin_tomar: { tecnicoId: null, estado: { not: "resuelto" } },
    mios: { tecnicoId: yo, estado: { not: "resuelto" } },
    abiertos: { estado: { not: "resuelto" } },
    resueltos: { estado: "resuelto" },
  };
  const filtros = {
    ...(tipo ? { tipoId: tipo } : {}),
    ...(prioridad ? { prioridad } : {}),
    ...(q
      ? {
          OR: [
            { titulo: { contains: q, mode: "insensitive" } },
            { solicitante: { nombre: { contains: q, mode: "insensitive" } } },
            ...(/^#?\d+$/.test(q) ? [{ id: Number(q.replace("#", "")) }] : []),
          ],
        }
      : {}),
  };

  const [tickets, ...cuentas] = await Promise.all([
    db.ticket.findMany({
      where: { ...VISTAS[vista], ...filtros },
      include: { ...INCLUIR_LISTA, ...lecturaDe(yo) },
      orderBy: vista === "resueltos" ? { resuelto: "desc" } : { creado: "asc" },
      take: vista === "resueltos" ? 100 : 300,
    }),
    db.ticket.count({ where: VISTAS.sin_tomar }),
    db.ticket.count({ where: VISTAS.mios }),
    db.ticket.count({ where: VISTAS.abiertos }),
  ]);

  // Abiertos: primero los más urgentes y, dentro de cada prioridad, los que esperan hace más tiempo
  if (vista !== "resueltos") tickets.sort((a, b) => ORDEN_PRIORIDAD[a.prioridad] - ORDEN_PRIORIDAD[b.prioridad] || a.creado - b.creado);

  res.json({
    // Solo marcamos novedad en lo que le importa a esta persona: los suyos abiertos y los que nadie tomó
    tickets: tickets.map((t) => ({
      ...ticketParaLista(t),
      novedad: t.estado !== "resuelto" && (!t.tecnicoId || t.tecnicoId === yo) && tieneNovedad(t),
    })),
    cuentas: { sin_tomar: cuentas[0], mios: cuentas[1], abiertos: cuentas[2] },
  });
});

// ---------- Crear ----------

// POST /api/tickets: crear un ticket. El solicitante lo crea a su nombre.
// El técnico o el supervisor pueden cargarlo en nombre de otra persona (solicitanteId + canal).
rutasTickets.post("/", limitarEscrituras, async (req, res) => {
  const datos = esquemaNuevoTicket.parse(req.body);
  const tipo = await db.tipoIncidencia.findFirst({ where: { id: datos.tipoId, activo: true } });
  if (!tipo) throw new ErrorConEstado(400, "Elegí un tipo de incidencia de la lista.", [{ campo: "tipoId", mensaje: "Elegí un tipo de la lista." }]);

  const yo = req.usuario;
  const enNombreDeOtro = ES_EQUIPO(yo) && req.body.solicitanteId != null;
  if (!ES_EQUIPO(yo) && req.body.solicitanteId != null) throw new ErrorConEstado(403, "No podés cargar tickets en nombre de otra persona.");

  let solicitante = yo;
  let canal = "sistema";
  let tomarlo = false;
  if (enNombreDeOtro) {
    const extra = esquemaEnNombreDe.parse(req.body);
    solicitante = await db.usuario.findFirst({ where: { id: extra.solicitanteId, activo: true } });
    if (!solicitante) throw new ErrorConEstado(400, "Elegí una persona de la lista.", [{ campo: "solicitanteId", mensaje: "Elegí una persona de la lista." }]);
    canal = extra.canal;
    tomarlo = extra.tomarlo;
  }

  const ahora = new Date();
  const eventos = [
    {
      autorId: yo.id,
      tipo: "creado",
      detalle: enNombreDeOtro ? `Cargó el ticket en nombre de ${solicitante.nombre} (${CANAL[canal]})` : "Creó el ticket",
      creado: ahora,
    },
  ];
  if (tomarlo) eventos.push({ autorId: yo.id, tipo: "tomado", detalle: "Tomó el ticket", creado: ahora });

  const ticket = await db.ticket.create({
    data: {
      ...datos,
      canal,
      solicitanteId: solicitante.id,
      cargadoPorId: yo.id,
      ...(tomarlo ? { tecnicoId: yo.id, estado: "en_resolucion", tomado: ahora } : {}),
      creado: ahora,
      actualizado: ahora,
      eventos: { create: eventos },
      lecturas: { create: { usuarioId: yo.id, visto: ahora } },
    },
  });
  res.status(201).json({ id: ticket.id });
});

// ---------- Un ticket ----------

// GET /api/tickets/:id: el detalle con notas e historial (sin notas internas para el solicitante)
rutasTickets.get("/:id", async (req, res) => {
  const ticket = await ticketVisible(req.params.id, req.usuario);
  await marcarVisto(req.usuario.id, ticket.id);
  res.json(ticketParaDetalle(ticket, req.usuario));
});

// POST /api/tickets/:id/notas: dejar una nota. Solo el equipo puede dejar notas internas.
rutasTickets.post("/:id/notas", limitarEscrituras, async (req, res) => {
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
    marcarVisto(req.usuario.id, ticket.id, ahora),
  ]);
  res.status(201).json({ ok: true });
});

// POST /api/tickets/:id/tomar: "lo tomo yo". Si nadie lo tenía, pasa a en resolución a mi nombre.
// También sirve para empezar uno que me asignaron.
rutasTickets.post("/:id/tomar", soloEquipo, async (req, res) => {
  const ticket = await ticketVisible(req.params.id, req.usuario, { tecnico: { select: { nombre: true } } });
  const yo = req.usuario;
  if (ticket.estado === "resuelto") throw new ErrorConEstado(409, "Este ticket ya está resuelto.");
  if (ticket.tecnicoId && ticket.tecnicoId !== yo.id) throw new ErrorConEstado(409, `Este ticket ya lo tiene ${ticket.tecnico.nombre}.`);
  if (ticket.tecnicoId === yo.id && ticket.estado === "en_resolucion") return res.json({ ok: true });

  const ahora = new Date();
  // updateMany con la condición "nadie lo tiene (o lo tengo yo)": si dos técnicos lo toman al mismo tiempo, gana uno solo
  const { count } = await db.ticket.updateMany({
    where: { id: ticket.id, estado: { not: "resuelto" }, OR: [{ tecnicoId: null }, { tecnicoId: yo.id }] },
    data: { tecnicoId: yo.id, estado: "en_resolucion", tomado: ticket.tomado ?? ahora, actualizado: ahora },
  });
  if (count === 0) throw new ErrorConEstado(409, "Otro técnico lo tomó recién. Recargá la página.");

  const detalle = ticket.tecnicoId === yo.id ? "Cambió el estado a En resolución" : "Tomó el ticket";
  await db.evento.create({ data: { ticketId: ticket.id, autorId: yo.id, tipo: ticket.tecnicoId === yo.id ? "estado" : "tomado", detalle, creado: ahora } });
  await marcarVisto(yo.id, ticket.id, ahora);
  res.json({ ok: true });
});

// PATCH /api/tickets/:id/estado: pasar a en resolución, marcar como resuelto o reabrir
rutasTickets.patch("/:id/estado", soloEquipo, async (req, res) => {
  const ticket = await ticketVisible(req.params.id, req.usuario, {});
  const { estado } = esquemaCambioEstado.parse(req.body);
  if (!ticket.tecnicoId) throw new ErrorConEstado(409, "Primero alguien tiene que tomar el ticket.");
  if (!puedeModificar(ticket, req.usuario)) throw new ErrorConEstado(403, "Solo el técnico que lo tiene (o el supervisor) puede cambiar el estado.");
  if (ticket.estado === estado) return res.json({ ok: true });

  const ahora = new Date();
  const detalle = estado === "resuelto" ? "Marcó el ticket como resuelto" : ticket.estado === "resuelto" ? "Reabrió el ticket" : `Cambió el estado a ${NOMBRE_ESTADO[estado]}`;
  await db.$transaction([
    db.ticket.update({
      where: { id: ticket.id },
      data: { estado, resuelto: estado === "resuelto" ? ahora : null, actualizado: ahora },
    }),
    db.evento.create({ data: { ticketId: ticket.id, autorId: req.usuario.id, tipo: "estado", detalle, creado: ahora } }),
    marcarVisto(req.usuario.id, ticket.id, ahora),
  ]);
  res.json({ ok: true });
});

// PATCH /api/tickets/:id/prioridad: el técnico puede corregir la prioridad que puso el solicitante
rutasTickets.patch("/:id/prioridad", soloEquipo, async (req, res) => {
  const ticket = await ticketVisible(req.params.id, req.usuario, {});
  const { prioridad } = esquemaCambioPrioridad.parse(req.body);
  if (ticket.tecnicoId && !puedeModificar(ticket, req.usuario)) {
    throw new ErrorConEstado(403, "Solo el técnico que lo tiene (o el supervisor) puede cambiar la prioridad.");
  }
  if (ticket.estado === "resuelto") throw new ErrorConEstado(409, "Este ticket ya está resuelto: reabrilo para cambiar la prioridad.");
  if (ticket.prioridad === prioridad) return res.json({ ok: true });

  const ahora = new Date();
  await db.$transaction([
    db.ticket.update({ where: { id: ticket.id }, data: { prioridad, actualizado: ahora } }),
    db.evento.create({
      data: {
        ticketId: ticket.id,
        autorId: req.usuario.id,
        tipo: "prioridad",
        detalle: `Cambió la prioridad de ${NOMBRE_PRIORIDAD[ticket.prioridad]} a ${NOMBRE_PRIORIDAD[prioridad]}`,
        creado: ahora,
      },
    }),
    marcarVisto(req.usuario.id, ticket.id, ahora),
  ]);
  res.json({ ok: true });
});

// POST /api/tickets/:id/asignar: el supervisor le asigna (o reasigna) el ticket a un técnico.
// Si estaba pendiente sigue pendiente hasta que el técnico lo empiece.
rutasTickets.post("/:id/asignar", requiereRol("supervisor"), async (req, res) => {
  const ticket = await ticketVisible(req.params.id, req.usuario, { tecnico: { select: { nombre: true } } });
  const { tecnicoId } = esquemaAsignar.parse(req.body);
  if (ticket.estado === "resuelto") throw new ErrorConEstado(409, "Este ticket ya está resuelto: reabrilo para reasignarlo.");
  const tecnico = await db.usuario.findFirst({ where: { id: tecnicoId, activo: true, rol: { in: ["tecnico", "supervisor"] } } });
  if (!tecnico) throw new ErrorConEstado(400, "Elegí un técnico de la lista.");
  if (ticket.tecnicoId === tecnico.id) return res.json({ ok: true });

  const ahora = new Date();
  const detalle = ticket.tecnico ? `Reasignó el ticket de ${ticket.tecnico.nombre} a ${tecnico.nombre}` : `Asignó el ticket a ${tecnico.nombre}`;
  await db.$transaction([
    db.ticket.update({ where: { id: ticket.id }, data: { tecnicoId: tecnico.id, tomado: ticket.tomado ?? ahora, actualizado: ahora } }),
    db.evento.create({ data: { ticketId: ticket.id, autorId: req.usuario.id, tipo: "asignado", detalle, creado: ahora } }),
    marcarVisto(req.usuario.id, ticket.id, ahora),
  ]);
  res.json({ ok: true });
});
