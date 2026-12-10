// Cómo se le manda un ticket a la página. Acá se decide qué ve cada rol:
// el solicitante nunca recibe las notas internas (las filtra el servidor, no la página).

export const ES_EQUIPO = (usuario) => usuario.rol === "tecnico" || usuario.rol === "supervisor";

const persona = { select: { id: true, nombre: true, area: true } };

// Qué traer de la base para la lista
export const INCLUIR_LISTA = {
  tipo: { select: { id: true, nombre: true } },
  solicitante: persona,
  tecnico: persona,
};

// Qué traer para el detalle
export const INCLUIR_DETALLE = {
  ...INCLUIR_LISTA,
  cargadoPor: persona,
  notas: { orderBy: { creado: "asc" }, include: { autor: { select: { id: true, nombre: true, rol: true } } } },
  eventos: { orderBy: { creado: "asc" }, include: { autor: { select: { id: true, nombre: true } } } },
};

export function ticketParaLista(t) {
  return {
    id: t.id,
    titulo: t.titulo,
    tipo: t.tipo,
    prioridad: t.prioridad,
    estado: t.estado,
    canal: t.canal,
    solicitante: t.solicitante,
    tecnico: t.tecnico,
    creado: t.creado,
    actualizado: t.actualizado,
    resuelto: t.resuelto,
  };
}

export function ticketParaDetalle(t, usuario) {
  const equipo = ES_EQUIPO(usuario);
  return {
    ...ticketParaLista(t),
    descripcion: t.descripcion,
    cargadoPor: t.cargadoPor,
    tomado: t.tomado,
    notas: t.notas
      .filter((n) => equipo || !n.interna)
      .map((n) => ({ id: n.id, texto: n.texto, interna: n.interna, creado: n.creado, autor: n.autor })),
    eventos: t.eventos.map((e) => ({ id: e.id, tipo: e.tipo, detalle: e.detalle, creado: e.creado, autor: e.autor })),
  };
}
