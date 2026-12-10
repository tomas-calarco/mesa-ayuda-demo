// Carga los datos iniciales: tipos de incidencia, usuarios y las cuentas de prueba de la demo.
// Se corre con: npm run db:semilla. Se puede correr de nuevo: no duplica nada.
// Los datos están en src/demo/datos-iniciales.js (todos PLACEHOLDER: la empresa es inventada).
import { PrismaClient } from "@prisma/client";
import { cargarDatosIniciales } from "../src/demo/datos-iniciales.js";

const db = new PrismaClient();

try {
  await cargarDatosIniciales(db);
  console.log("Listo: tipos de incidencia y usuarios cargados.");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await db.$disconnect();
}
