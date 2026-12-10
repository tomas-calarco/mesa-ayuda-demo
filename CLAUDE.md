# Reglas para Claude en este repo

Respondé siempre en español (rioplatense).

## Dónde trabajar

- Programá siempre sobre la carpeta de este repo en mi computadora (la carpeta donde está este `CLAUDE.md`), nunca en una copia en la nube, así veo los cambios en vivo en mi compu.
- Si no tenés acceso a esa carpeta, avisame antes de empezar en vez de trabajar en otro lado.

## Git

- Nunca hagas `git push` sin que te lo pida explícitamente.
- No hagas commit automáticamente. Cuando termines un cambio:
  1. Decime qué archivos modificaste y qué cambió.
  2. Esperá a que lo revise en el navegador.
  3. Cuando lo apruebe, proponé el mensaje del commit y esperá mi OK.
- Explicame en una línea cada comando de git que uses (estoy aprendiendo).
- Para deshacer cambios usá `git revert`, nunca `git reset --hard`.
- Un cambio por vez: cada commit trata un solo tema.
- Mensajes de commit en español, cortos y en infinitivo (por ejemplo "Agregar bandeja del técnico").

## Código

- Stack: React (Vite) en el front, Node + Express en el backend, PostgreSQL (Neon) con Prisma. Íconos con Lucide y fuentes de Google Fonts (IBM Plex). Antes de sumar cualquier otra librería o servicio, explicame para qué sirve y lo decidimos juntos.
- Explicame con palabras simples cada comando nuevo que haya que correr y para qué sirve.
- Todo el contenido va en español.
- Archivos y carpetas en minúsculas, sin tildes ni espacios, con guiones. Los componentes de React van en PascalCase.

## Seguridad

- Nunca pongas contraseñas, claves de API ni tokens en el código: ni en el front, ni en comentarios, ni en archivos del repo.
- Las claves van en `.env` (en `.gitignore`). En el repo solo va un `.env.example` sin valores.
- Logins y permisos de cada rol (solicitante, técnico, supervisor) se validan siempre en el servidor. Contraseñas hasheadas.
- Un solicitante solo ve sus propios tickets y nunca ve las notas internas: eso lo filtra el servidor, no la página.
- Las cuentas de prueba (`solicitante-demo`, `tecnico-demo`, `supervisor-demo`) son públicas a propósito y solo dan acceso a la base de demo; sus contraseñas salen de variables de entorno.

## Estructura

- Front en `front/`, backend en `back/`, cada uno con su `package.json`. `api/index.js` es la entrada en Vercel.
- Desde el portafolio se enlaza a este proyecto con una tarjeta.

## Calidad

- Antes de dar un cambio por terminado, revisalo en vista de celular (unos 375px).
- Accesibilidad básica: texto alternativo, buen contraste y que todo se use con el teclado.
- Datos inventados (empresa "Grupo Andes", personas, áreas) se marcan con `PLACEHOLDER`.

## Plugins y skills

- Antes de programar: leé el `DESIGN.md` y respetalo.
- Al terminar una página o un cambio grande: revisión con `website-design:web-review` y, en el backend, revisión de código y de seguridad. Contame lo que encontraste antes de darlo por terminado.
