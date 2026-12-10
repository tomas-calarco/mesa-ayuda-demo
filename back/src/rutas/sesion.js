// Sesión: quién está conectado, ingresar con usuario y contraseña, entrar con una cuenta demo y salir.
import bcrypt from "bcrypt";
import { Router } from "express";
import { config } from "../config.js";
import { db } from "../db.js";
import { ErrorConEstado } from "../middlewares/errores.js";
import { DATOS_SESION, usuarioDeLaSesion } from "../middlewares/requiere-sesion.js";
import { estaBloqueado, limpiarIntentos, sumarIntento } from "../seguridad/limite-intentos.js";
import { crearToken, NOMBRE_COOKIE, opcionesCookie } from "../seguridad/sesion.js";
import { esquemaLogin, esquemaRol } from "../validaciones.js";

export const rutasSesion = Router();

// Hash de una contraseña cualquiera: si el usuario no existe igual comparamos,
// así la respuesta tarda lo mismo y no se puede adivinar qué usuarios existen.
const HASH_FALSO = bcrypt.hashSync("contraseña-que-no-existe", 12);

const datosPublicos = (u) => ({ id: u.id, nombre: u.nombre, usuario: u.usuario, area: u.area, rol: u.rol, cuentaDemo: u.cuentaDemo });

// GET /api/sesion: quién está conectado (o null) y si es la demo
rutasSesion.get("/", async (req, res) => {
  const usuario = await usuarioDeLaSesion(req);
  res.json({ usuario: usuario ? datosPublicos(usuario) : null, modoDemo: config.modoDemo });
});

// POST /api/sesion/ingresar: con usuario y contraseña
rutasSesion.post("/ingresar", async (req, res) => {
  const { usuario, contrasena } = esquemaLogin.parse(req.body);
  const clave = `login|${req.ip}|${usuario}`;
  if ((await estaBloqueado(clave)) || (await estaBloqueado(`login|${req.ip}`))) {
    throw new ErrorConEstado(429, "Demasiados intentos. Probá de nuevo en 15 minutos.");
  }
  const encontrado = await db.usuario.findUnique({ where: { usuario } });
  const valida = await bcrypt.compare(contrasena, encontrado?.passwordHash ?? HASH_FALSO);
  if (!encontrado || !valida || !encontrado.activo) {
    await sumarIntento(clave);
    await sumarIntento(`login|${req.ip}`);
    throw new ErrorConEstado(401, "Usuario o contraseña incorrectos.");
  }
  await limpiarIntentos(clave);
  res.cookie(NOMBRE_COOKIE, crearToken(encontrado.id), opcionesCookie());
  res.json({ usuario: datosPublicos(encontrado) });
});

// POST /api/sesion/demo: entrar con la cuenta de prueba de un rol, sin escribir contraseña.
// Solo existe en modo demo, y solo entra a las cuentas marcadas como de prueba.
rutasSesion.post("/demo", async (req, res) => {
  if (!config.modoDemo) throw new ErrorConEstado(404, "No existe esa ruta.");
  const { rol } = esquemaRol.parse(req.body);
  const usuario = await db.usuario.findFirst({ where: { rol, cuentaDemo: true, activo: true }, select: DATOS_SESION });
  if (!usuario) throw new ErrorConEstado(503, "La cuenta de prueba no está disponible. Probá en un rato.");
  res.cookie(NOMBRE_COOKIE, crearToken(usuario.id), opcionesCookie());
  res.json({ usuario: datosPublicos(usuario) });
});

// POST /api/sesion/salir
rutasSesion.post("/salir", (_req, res) => {
  const { maxAge: _maxAge, ...opciones } = opcionesCookie();
  res.clearCookie(NOMBRE_COOKIE, opciones);
  res.status(204).end();
});
