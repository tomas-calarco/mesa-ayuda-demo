// Quién está conectado. La sesión vive en una cookie httpOnly que maneja el servidor:
// acá solo preguntamos /api/sesion para saber si hay alguien, quién es y si estamos en la demo.
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "./api.js";

const Contexto = createContext(null);

// Pantalla de inicio de cada rol
export const INICIO_POR_ROL = { solicitante: "/mis-tickets", tecnico: "/bandeja", supervisor: "/bandeja" };
export const NOMBRE_ROL = { solicitante: "Solicitante", tecnico: "Técnico", supervisor: "Supervisor" };

export function SesionProvider({ children }) {
  const [estado, setEstado] = useState({ cargando: true, usuario: null, modoDemo: false });

  const recargar = useCallback(async () => {
    try {
      const { usuario, modoDemo } = await api("/sesion");
      setEstado({ cargando: false, usuario, modoDemo });
    } catch {
      setEstado((e) => ({ ...e, cargando: false, usuario: null }));
    }
  }, []);

  useEffect(() => {
    recargar();
  }, [recargar]);

  const ingresar = async (usuario, contrasena) => {
    const datos = await api("/sesion/ingresar", { metodo: "POST", cuerpo: { usuario, contrasena } });
    setEstado((e) => ({ ...e, usuario: datos.usuario }));
    return datos.usuario;
  };

  const entrarDemo = async (rol) => {
    const datos = await api("/sesion/demo", { metodo: "POST", cuerpo: { rol } });
    setEstado((e) => ({ ...e, usuario: datos.usuario }));
    return datos.usuario;
  };

  const salir = async () => {
    await api("/sesion/salir", { metodo: "POST", cuerpo: {} }).catch(() => {});
    setEstado((e) => ({ ...e, usuario: null }));
  };

  return <Contexto.Provider value={{ ...estado, recargar, ingresar, entrarDemo, salir }}>{children}</Contexto.Provider>;
}

export const usarSesion = () => useContext(Contexto);
