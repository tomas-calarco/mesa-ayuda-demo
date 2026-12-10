// Limita los intentos (de login, y de tickets y notas nuevas) para que nadie pruebe contraseñas o llene la base sin parar.
// Se guarda en la base: en Vercel puede haber varios servidores a la vez y la memoria de cada uno es distinta.
import { db } from "../db.js";
import { ErrorConEstado } from "../middlewares/errores.js";

const MAXIMO = 5;
const VENTANA_MS = 15 * 60 * 1000; // 15 minutos

export async function estaBloqueado(clave, maximo = MAXIMO) {
  const registro = await db.intento.findUnique({ where: { clave } });
  return Boolean(registro && registro.hasta > new Date() && registro.cantidad >= maximo);
}

// Suma un intento en una sola consulta (así dos pedidos al mismo tiempo no se pisan).
// Si la ventana anterior ya venció, vuelve a empezar desde 1.
export async function sumarIntento(clave, ventanaMs = VENTANA_MS) {
  const hasta = new Date(Date.now() + ventanaMs);
  await db.$executeRaw`
    INSERT INTO "Intento" ("clave", "cantidad", "hasta") VALUES (${clave}, 1, ${hasta})
    ON CONFLICT ("clave") DO UPDATE SET
      "cantidad" = CASE WHEN "Intento"."hasta" < NOW() THEN 1 ELSE "Intento"."cantidad" + 1 END,
      "hasta" = CASE WHEN "Intento"."hasta" < NOW() THEN EXCLUDED."hasta" ELSE "Intento"."hasta" END`;
  // De paso, limpia los registros vencidos hace más de un día para que la tabla no crezca
  await db.intento.deleteMany({ where: { hasta: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } } });
}

export async function limpiarIntentos(clave) {
  await db.intento.deleteMany({ where: { clave } });
}

// Para tickets y notas nuevas: hasta 40 por hora desde una misma conexión.
// Alcanza de sobra para una persona probando la demo y frena a un programa que quiera llenar la base.
const MAXIMO_ESCRITURAS = 40;
const VENTANA_ESCRITURAS_MS = 60 * 60 * 1000;

export async function limitarEscrituras(req, _res, next) {
  const clave = `escritura|${req.ip}`;
  if (await estaBloqueado(clave, MAXIMO_ESCRITURAS)) {
    return next(new ErrorConEstado(429, "Cargaste muchos tickets y notas seguidos. Probá de nuevo en un rato."));
  }
  await sumarIntento(clave, VENTANA_ESCRITURAS_MS);
  next();
}
