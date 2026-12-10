// Reglas de los datos que manda la página. El servidor nunca confía en lo que llega del navegador:
// todo pasa por acá antes de tocar la base.
import { z } from "zod";

export const esquemaLogin = z.object({
  usuario: z.string().trim().toLowerCase().min(1, "Escribí tu usuario.").max(60),
  contrasena: z.string().min(1, "Escribí tu contraseña.").max(200),
});

export const esquemaRol = z.object({
  rol: z.enum(["solicitante", "tecnico", "supervisor"], { error: "Rol no válido." }),
});

export const esquemaId = z.coerce.number({ error: "Número de ticket no válido." }).int().positive().max(2_000_000_000);

export const esquemaNuevoTicket = z.object({
  tipoId: z.coerce.number({ error: "Elegí el tipo de incidencia." }).int().positive(),
  titulo: z.string().trim().min(5, "Contá en pocas palabras qué pasa (mínimo 5 letras).").max(120, "El título puede tener hasta 120 caracteres."),
  descripcion: z.string().trim().min(10, "Contá un poco más qué te pasa (mínimo 10 letras).").max(2000, "La descripción puede tener hasta 2000 caracteres."),
  prioridad: z.enum(["baja", "media", "alta", "urgente"], { error: "Elegí la prioridad." }),
});

export const esquemaNota = z.object({
  texto: z.string().trim().min(1, "Escribí la nota.").max(2000, "La nota puede tener hasta 2000 caracteres."),
  interna: z.boolean().optional().default(false),
});
