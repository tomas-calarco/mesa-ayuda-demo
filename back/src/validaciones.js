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

// Carga de un ticket por un técnico en nombre de otra persona
export const esquemaEnNombreDe = z.object({
  solicitanteId: z.coerce.number({ error: "Elegí quién lo pide." }).int().positive(),
  canal: z.enum(["telefono", "mensaje"], { error: "Elegí por dónde llegó el pedido." }),
  tomarlo: z.boolean().optional().default(true),
});

export const esquemaBandeja = z.object({
  vista: z.enum(["sin_tomar", "mios", "abiertos", "resueltos"]).optional().default("abiertos"),
  tipo: z.coerce.number().int().positive().optional(),
  prioridad: z.enum(["baja", "media", "alta", "urgente"]).optional(),
  q: z.string().trim().max(80).optional(),
});

export const esquemaCambioEstado = z.object({
  estado: z.enum(["pendiente", "en_resolucion", "resuelto"], { error: "Estado no válido." }),
});

export const esquemaCambioPrioridad = z.object({
  prioridad: z.enum(["baja", "media", "alta", "urgente"], { error: "Prioridad no válida." }),
});

export const esquemaAsignar = z.object({
  tecnicoId: z.coerce.number({ error: "Elegí un técnico." }).int().positive(),
});

export const esquemaTablero = z.object({
  dias: z.coerce.number().int().refine((d) => [7, 30].includes(d), "Período no válido.").optional().default(30),
});
