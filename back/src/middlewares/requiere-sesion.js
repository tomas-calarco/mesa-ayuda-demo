import { db } from "../db.js";
import { leerCookie, leerToken, NOMBRE_COOKIE } from "../seguridad/sesion.js";

export const DATOS_SESION = { id: true, nombre: true, usuario: true, area: true, rol: true, activo: true, cuentaDemo: true };

// Lee la sesión de la cookie y devuelve el usuario activo, o null
export async function usuarioDeLaSesion(req) {
  const usuarioId = leerToken(leerCookie(req, NOMBRE_COOKIE));
  if (!usuarioId) return null;
  const usuario = await db.usuario.findUnique({ where: { id: usuarioId }, select: DATOS_SESION });
  return usuario?.activo ? usuario : null;
}

// Protege las rutas: si no hay una sesión válida de un usuario activo, responde 401
export async function requiereSesion(req, res, next) {
  const usuario = await usuarioDeLaSesion(req);
  if (!usuario) return res.status(401).json({ error: "Tenés que iniciar sesión." });
  req.usuario = usuario;
  next();
}

// Solo deja pasar a los roles indicados. Se usa después de requiereSesion.
// Ejemplo: requiereRol("tecnico", "supervisor")
export function requiereRol(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.usuario?.rol)) return res.status(403).json({ error: "No tenés permiso para hacer esto." });
    next();
  };
}
