// Datos con los que arranca Incidencias (y a los que vuelve la demo cada noche).
// La empresa "Grupo Andes", las personas y las áreas son inventadas: PLACEHOLDER.
import bcrypt from "bcrypt";

export const TIPOS = [
  { nombre: "PC / hardware", orden: 1 },
  { nombre: "Impresora", orden: 2 },
  { nombre: "Sistema / software", orden: 3 },
  { nombre: "Accesos y contraseñas", orden: 4 },
  { nombre: "Red / internet", orden: 5 },
  { nombre: "Otro", orden: 6 },
];

// "variable" = de qué variable de entorno sale la contraseña de la cuenta de prueba.
// Los que no tienen variable no se pueden usar para entrar: están para que la demo tenga gente (PLACEHOLDER).
export const USUARIOS = [
  { usuario: "solicitante-demo", nombre: "Marina López", area: "Administración", rol: "solicitante", variable: "SOLICITANTE_DEMO_PASSWORD" },
  { usuario: "tecnico-demo", nombre: "Martín Gómez", area: "Sistemas", rol: "tecnico", variable: "TECNICO_DEMO_PASSWORD" },
  { usuario: "supervisor-demo", nombre: "Andrea Molina", area: "Sistemas", rol: "supervisor", variable: "SUPERVISOR_DEMO_PASSWORD" },
  { usuario: "lucia.fernandez", nombre: "Lucía Fernández", area: "Sistemas", rol: "tecnico", variable: null },
  { usuario: "pablo.diaz", nombre: "Pablo Díaz", area: "Sistemas", rol: "tecnico", variable: null },
  { usuario: "jorge.paredes", nombre: "Jorge Paredes", area: "Depósito", rol: "solicitante", variable: null },
  { usuario: "carla.benitez", nombre: "Carla Benítez", area: "Ventas", rol: "solicitante", variable: null },
  { usuario: "hernan.sosa", nombre: "Hernán Sosa", area: "Recursos Humanos", rol: "solicitante", variable: null },
  { usuario: "valeria.rios", nombre: "Valeria Ríos", area: "Compras", rol: "solicitante", variable: null },
  { usuario: "diego.acosta", nombre: "Diego Acosta", area: "Recepción", rol: "solicitante", variable: null },
  { usuario: "sofia.herrera", nombre: "Sofía Herrera", area: "Contaduría", rol: "solicitante", variable: null },
];

function contrasena(nombre) {
  const valor = process.env[nombre];
  if (!valor || valor.length < 12) throw new Error(`Falta ${nombre} en las variables de entorno (mínimo 12 caracteres).`);
  return valor;
}

// Carga (o vuelve a dejar como al principio) tipos de incidencia y usuarios. Se puede correr muchas veces: no duplica nada.
export async function cargarDatosIniciales(db) {
  for (const t of TIPOS) {
    await db.tipoIncidencia.upsert({ where: { nombre: t.nombre }, update: { ...t, activo: true }, create: t });
  }

  for (const { variable, ...u } of USUARIOS) {
    // Sin cuenta de prueba: contraseña al azar que nadie conoce
    const clave = variable ? contrasena(variable) : crypto.randomUUID();
    const datos = { ...u, activo: true, passwordHash: await bcrypt.hash(clave, 12), cuentaDemo: Boolean(variable) };
    await db.usuario.upsert({ where: { usuario: u.usuario }, update: datos, create: datos });
  }
}
