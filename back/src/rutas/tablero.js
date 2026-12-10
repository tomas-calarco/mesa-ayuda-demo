// Tablero del supervisor: cómo está la mesa de ayuda ahora y cómo viene el período (últimos 7 o 30 días).
import { Router } from "express";
import { db } from "../db.js";
import { requiereRol, requiereSesion } from "../middlewares/requiere-sesion.js";
import { esquemaTablero } from "../validaciones.js";

export const rutasTablero = Router();
rutasTablero.use(requiereSesion, requiereRol("supervisor"));

const MIN = 60 * 1000;
const promedioMinutos = (lista) => (lista.length ? Math.round(lista.reduce((a, b) => a + b, 0) / lista.length / MIN) : null);
const ORDEN_PRIORIDAD = ["urgente", "alta", "media", "baja"];

// GET /api/tablero?dias=30
rutasTablero.get("/", async (req, res) => {
  const { dias } = esquemaTablero.parse(req.query);
  const desde = new Date(Date.now() - dias * 24 * 60 * MIN);
  const inicioHoy = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Argentina/Buenos_Aires" }));
  inicioHoy.setHours(0, 0, 0, 0);
  // inicioHoy quedó en hora "de pared" de Argentina: lo pasamos a UTC (Argentina es UTC-3)
  const hoyUtc = new Date(Date.UTC(inicioHoy.getFullYear(), inicioHoy.getMonth(), inicioHoy.getDate(), 3));

  const [abiertos, delPeriodo, tipos, equipo] = await Promise.all([
    db.ticket.findMany({ where: { estado: { not: "resuelto" } }, select: { estado: true, prioridad: true, tecnicoId: true, creado: true } }),
    db.ticket.findMany({
      where: { OR: [{ creado: { gte: desde } }, { resuelto: { gte: desde } }] },
      select: { tipoId: true, creado: true, tomado: true, resuelto: true, tecnicoId: true },
    }),
    db.tipoIncidencia.findMany({ where: { activo: true }, orderBy: { orden: "asc" }, select: { id: true, nombre: true } }),
    db.usuario.findMany({ where: { activo: true, rol: { in: ["tecnico", "supervisor"] } }, orderBy: { nombre: "asc" }, select: { id: true, nombre: true } }),
  ]);

  const creados = delPeriodo.filter((t) => t.creado >= desde);
  const resueltos = delPeriodo.filter((t) => t.resuelto && t.resuelto >= desde);

  // Lo más viejo que está esperando que alguien lo tome
  const sinTomar = abiertos.filter((t) => !t.tecnicoId);
  const esperaMasLarga = sinTomar.length ? Math.round((Date.now() - Math.min(...sinTomar.map((t) => t.creado.getTime()))) / MIN) : null;

  res.json({
    dias,
    ahora: {
      sinTomar: sinTomar.length,
      pendientes: abiertos.filter((t) => t.estado === "pendiente").length,
      enResolucion: abiertos.filter((t) => t.estado === "en_resolucion").length,
      urgentesAbiertos: abiertos.filter((t) => t.prioridad === "urgente").length,
      esperaMasLargaMin: esperaMasLarga,
      porPrioridad: ORDEN_PRIORIDAD.map((p) => ({ prioridad: p, cantidad: abiertos.filter((t) => t.prioridad === p).length })),
    },
    periodo: {
      creados: creados.length,
      resueltos: resueltos.length,
      resueltosHoy: resueltos.filter((t) => t.resuelto >= hoyUtc).length,
      primeraRespuestaMin: promedioMinutos(creados.filter((t) => t.tomado).map((t) => t.tomado - t.creado)),
      resolucionMin: promedioMinutos(resueltos.map((t) => t.resuelto - t.creado)),
      porTipo: tipos
        .map((tipo) => ({ tipo: tipo.nombre, cantidad: creados.filter((t) => t.tipoId === tipo.id).length }))
        .sort((a, b) => b.cantidad - a.cantidad),
    },
    porTecnico: equipo
      .map((u) => {
        const suyos = resueltos.filter((t) => t.tecnicoId === u.id);
        return {
          id: u.id,
          nombre: u.nombre,
          abiertos: abiertos.filter((t) => t.tecnicoId === u.id).length,
          resueltos: suyos.length,
          resolucionMin: promedioMinutos(suyos.map((t) => t.resuelto - t.creado)),
        };
      })
      .sort((a, b) => b.resueltos - a.resueltos),
  });
});
