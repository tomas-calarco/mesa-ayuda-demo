// Deja la demo como recién instalada: borra lo que cargaron los visitantes y vuelve a cargar los tickets de ejemplo.
// Se corre con: npm run db:reiniciar-demo. Es lo mismo que hace el cron de Vercel cada noche.
// Solo funciona en la base de la demo (la que tiene las cuentas de prueba).
import { PrismaClient } from "@prisma/client";
import { reiniciarDemo } from "../src/demo/reiniciar.js";

const db = new PrismaClient();

try {
  const { tickets } = await reiniciarDemo(db);
  console.log(`Listo: demo reiniciada con ${tickets} tickets de ejemplo.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await db.$disconnect();
}
