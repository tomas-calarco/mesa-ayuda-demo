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
