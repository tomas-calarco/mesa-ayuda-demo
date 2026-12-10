# Incidencias · mesa de ayuda (demo)

Sistema de tickets para la mesa de ayuda de una empresa. El empleado carga una incidencia (tipo, prioridad y descripción); le llega a todos los técnicos, uno la toma y la pasa de **pendiente** a **en resolución** y a **resuelto**, dejando notas para pedir datos (y notas internas que el solicitante no ve). El supervisor puede asignar tickets y ve un tablero con tiempos de respuesta. Los técnicos también cargan tickets en nombre de quien llamó al interno o escribió por mensaje.

La empresa ("Grupo Andes"), las personas y los tickets son inventados: PLACEHOLDER.

- `back/`: API con Node + Express y PostgreSQL (Neon) con Prisma.
- `front/`: la página en React (Vite).
- `api/index.js`: entrada de la API cuando se publica en Vercel.
- `DESIGN.md`: el sistema de diseño.

## Levantar en tu compu

1. En [Neon](https://neon.tech), creá un proyecto y copiá las dos "connection string" (con y sin *Connection pooling*).
2. En `back/`, completá el `.env` (si no existe, copiá `.env.example` como `.env`). Para generar claves al azar:
   `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`
3. En `back/`:
   - `npm install`: instala las librerías.
   - `npm run db:migrar`: crea las tablas en la base.
   - `npm run db:semilla`: carga los tipos de incidencia, los usuarios y las cuentas de prueba.
   - `npm run db:reiniciar-demo`: borra todo y carga los tickets de ejemplo (números desde el 1001).
   - `npm run dev`: levanta la API en http://localhost:3000.
4. En `front/`: `npm install` y después `npm run dev`. La página queda en http://localhost:5173.

## Roles

| Rol | Cuenta de prueba | Qué hace |
|---|---|---|
| Solicitante | `solicitante-demo` | Carga incidencias, ve las suyas y responde las notas del técnico |
| Técnico | `tecnico-demo` | Bandeja de todos los tickets, los toma, cambia estado y prioridad, deja notas y carga tickets en nombre de otros |
| Supervisor | `supervisor-demo` | Todo lo del técnico, más asignar tickets y el tablero |

## Modo demo

Con `MODO_DEMO=true`, el ingreso muestra las tres cuentas de prueba (sus contraseñas salen del `.env`, no del código) y cada noche (3 de la mañana de Argentina) el cron de Vercel llama a `/api/cron/reiniciar-demo`, que deja la demo como recién instalada. Para eso hay que cargar en Vercel `CRON_SECRET`; sin esa clave la ruta responde 401.

Para una empresa real: `MODO_DEMO=false`, sin cuentas de prueba y sin el cron de `vercel.json`.
