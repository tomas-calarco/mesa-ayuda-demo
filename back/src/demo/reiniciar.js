// Reinicio de la demo: borra todo lo que cargaron los visitantes y deja Incidencias como al principio,
// con los tickets de ejemplo (un mes de resueltos para el tablero, algunos en curso y otros pendientes).
// Lo corre el cron de Vercel cada noche y `npm run db:reiniciar-demo`.
import { cargarDatosIniciales, USUARIOS } from "./datos-iniciales.js";
import { TICKETS } from "./tickets-ejemplo.js";

const PRIORIDAD = { baja: "Baja", media: "Media", alta: "Alta", urgente: "Urgente" };
const CANAL = { telefono: "llamó al interno", mensaje: "escribió por mensaje" };
const MIN = 60 * 1000;
const HORA = 60 * MIN;
const DESFASE_ARGENTINA = -3; // UTC-3, sin horario de verano

// Lleva una fecha al horario de oficina más cercano hacia atrás (lunes a viernes de 8 a 18, hora de Argentina),
// así los tickets de ejemplo no aparecen creados a las 5 de la mañana o un domingo.
function enHorarioDeOficina(fecha) {
  let f = new Date(fecha);
  const horaLocal = (f.getUTCHours() + DESFASE_ARGENTINA + 24) % 24;
  if (horaLocal < 8) f = new Date(f.getTime() - (horaLocal + 7) * HORA); // pasa al día anterior, 17 h
  else if (horaLocal >= 18) f = new Date(f.getTime() - (horaLocal - 17) * HORA); // mismo día, 17 h
  const diaLocal = new Date(f.getTime() + DESFASE_ARGENTINA * HORA).getUTCDay();
  if (diaLocal === 6) f = new Date(f.getTime() - 24 * HORA); // sábado: viernes
  if (diaLocal === 0) f = new Date(f.getTime() - 48 * HORA); // domingo: viernes
  return f;
}

// Arma un ticket de ejemplo con sus notas, su historial y quién ya lo vio
function armarTicket(t, { ahora, usuarios, tipos }) {
  const u = (clave) => usuarios[clave];
  const creado = enHorarioDeOficina(new Date(ahora.getTime() - t.h * HORA));
  const en = (minutos) => new Date(creado.getTime() + minutos * MIN);
  const solicitante = u(t.sol);
  const canal = t.canal ?? "sistema";
  const cargadoPor = canal === "sistema" ? solicitante : u(t.cargo);
  const tecnico = t.tec ? u(t.tec) : null;
  const supervisor = u("supervisor-demo");

  const eventos = [
    {
      autorId: cargadoPor.id,
      tipo: "creado",
      detalle: canal === "sistema" ? "Creó el ticket" : `Cargó el ticket en nombre de ${solicitante.nombre} (${CANAL[canal]})`,
      creado: creado,
    },
  ];

  // Estado: sin técnico = pendiente; asignado y sin empezar = pendiente; tomado o empezado = en resolución; con hora de cierre = resuelto
  let estado = "pendiente";
  if (tecnico) {
    if (t.asigno) {
      eventos.push({ autorId: supervisor.id, tipo: "asignado", detalle: `Asignó el ticket a ${tecnico.nombre}`, creado: en(t.tomado) });
      if (t.inicio != null) {
        eventos.push({ autorId: tecnico.id, tipo: "estado", detalle: "Cambió el estado a En resolución", creado: en(t.inicio) });
        estado = "en_resolucion";
      }
    } else {
      eventos.push({ autorId: tecnico.id, tipo: "tomado", detalle: "Tomó el ticket", creado: en(t.tomado) });
      estado = "en_resolucion";
    }
    if (t.priAntes) {
      const momento = en((t.inicio ?? t.tomado) + 1);
      eventos.push({ autorId: tecnico.id, tipo: "prioridad", detalle: `Cambió la prioridad de ${PRIORIDAD[t.priAntes]} a ${PRIORIDAD[t.pri]}`, creado: momento });
    }
    if (t.resuelto != null) {
      eventos.push({ autorId: tecnico.id, tipo: "estado", detalle: "Marcó el ticket como resuelto", creado: en(t.resuelto) });
      estado = "resuelto";
    }
  }

  const notas = (t.notas ?? []).map((n) => ({ autorId: u(n.de).id, texto: n.texto, interna: Boolean(n.interna), creado: en(n.min) }));
  const momentos = [...eventos, ...notas].map((x) => x.creado.getTime());
  const actualizado = new Date(Math.max(...momentos));

  // Lecturas: el solicitante y el técnico ya vieron todo, salvo el caso "novedad"
  // (el solicitante no vio la última nota pública, así la demo muestra el contador)
  const lecturas = [];
  if (t.novedad) {
    const ultimaPublica = Math.max(...notas.filter((n) => !n.interna).map((n) => n.creado.getTime()));
    lecturas.push({ usuarioId: solicitante.id, visto: new Date(ultimaPublica - MIN) });
  } else {
    lecturas.push({ usuarioId: solicitante.id, visto: actualizado });
  }
  if (tecnico && tecnico.id !== solicitante.id) lecturas.push({ usuarioId: tecnico.id, visto: actualizado });
  if (cargadoPor.id !== solicitante.id && cargadoPor.id !== tecnico?.id) lecturas.push({ usuarioId: cargadoPor.id, visto: actualizado });

  return {
    titulo: t.titulo,
    descripcion: t.desc,
    tipoId: tipos[t.tipo],
    prioridad: t.pri,
    estado,
    canal,
    solicitanteId: solicitante.id,
    cargadoPorId: cargadoPor.id,
    tecnicoId: tecnico?.id ?? null,
    creado,
    tomado: tecnico ? en(t.tomado) : null,
    resuelto: t.resuelto != null ? en(t.resuelto) : null,
    actualizado,
    eventos: { create: eventos },
    notas: { create: notas },
    lecturas: { create: lecturas },
  };
}

export async function reiniciarDemo(db, { ahora = new Date() } = {}) {
  // Seguro: borra todo, así que solo corre en la base de la demo (la que tiene las cuentas de prueba)
  if (!(await db.usuario.findFirst({ where: { cuentaDemo: true } }))) {
    throw new Error("Esta base no es la de la demo (no tiene cuentas de prueba). No toco nada.");
  }

  // 1. Borrar lo que cargaron los visitantes (las notas, el historial y las lecturas se borran con cada ticket)
  await db.ticket.deleteMany();
  await db.intento.deleteMany();
  await db.usuario.deleteMany({ where: { usuario: { notIn: USUARIOS.map((x) => x.usuario) } } });

  // 2. Volver a los tipos de incidencia y usuarios del principio (y las contraseñas de prueba)
  await cargarDatosIniciales(db);

  // 3. Los números de ticket vuelven a empezar en 1001
  await db.$executeRawUnsafe(`ALTER SEQUENCE "Ticket_id_seq" RESTART WITH 1001`);

  // 4. Tickets de ejemplo, del más viejo al más nuevo (así los números quedan en orden)
  const usuarios = Object.fromEntries((await db.usuario.findMany()).map((x) => [x.usuario, x]));
  const tipos = Object.fromEntries((await db.tipoIncidencia.findMany()).map((x) => [x.nombre, x.id]));
  const ordenados = [...TICKETS].sort((a, b) => b.h - a.h);
  for (const t of ordenados) {
    await db.ticket.create({ data: armarTicket(t, { ahora, usuarios, tipos }) });
  }

  return { tickets: ordenados.length };
}
