import { ClipboardList, Headset, LayoutDashboard, Ticket } from "lucide-react";
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { INICIO_POR_ROL, usarSesion } from "../sesion.jsx";
import "./ingresar.css";

// Las tres cuentas de prueba de la demo. Se entra sin contraseña: el servidor solo lo permite en modo demo.
const ROLES_DEMO = [
  {
    rol: "solicitante",
    titulo: "Solicitante",
    icono: ClipboardList,
    texto: "Un empleado de la empresa: carga una incidencia, elige el tipo y la prioridad, y sigue su estado.",
  },
  {
    rol: "tecnico",
    titulo: "Técnico",
    icono: Headset,
    texto: "Ve la bandeja de todos los tickets, toma uno, deja notas, lo resuelve y carga pedidos que llegan por teléfono.",
  },
  {
    rol: "supervisor",
    titulo: "Supervisor",
    icono: LayoutDashboard,
    texto: "Todo lo del técnico, más asignar tickets y un tablero con tiempos de respuesta.",
  },
];

export default function Ingresar() {
  const { cargando, usuario, modoDemo, ingresar, entrarDemo } = usarSesion();
  const navegar = useNavigate();
  const [enviando, setEnviando] = useState(null); // qué botón está esperando respuesta
  const [error, setError] = useState("");
  const [datos, setDatos] = useState({ usuario: "", contrasena: "" });

  if (cargando) return <p className="cargando">Cargando…</p>;
  if (usuario) return <Navigate to={INICIO_POR_ROL[usuario.rol]} replace />;

  async function probar(accion, quien) {
    setEnviando(quien);
    setError("");
    try {
      const u = await accion();
      navegar(INICIO_POR_ROL[u.rol], { replace: true });
    } catch (e) {
      setError(e.message);
      setEnviando(null);
    }
  }

  function enviarFormulario(evento) {
    evento.preventDefault();
    probar(() => ingresar(datos.usuario, datos.contrasena), "formulario");
  }

  return (
    <div className="ingreso">
      <header className="ingreso-marca">
        <div className="ingreso-logo">
          <Ticket size={28} strokeWidth={1.5} aria-hidden="true" />
          <span>Incidencias</span>
        </div>
        <p className="ingreso-empresa">Mesa de ayuda · Grupo Andes</p>
        <p className="ingreso-bajada">
          Cargá un pedido a Sistemas y seguí en qué estado está, sin llamar al interno ni mandar mensajes.
        </p>
      </header>

      <main className="ingreso-contenido">
        {modoDemo && (
          <section aria-labelledby="t-demo">
            <h1 id="t-demo" className="ingreso-titulo">Probá la demo</h1>
            <p className="ingreso-ayuda">Elegí con qué rol entrar. Los datos son inventados y se reinician cada noche.</p>
            <ul className="roles-demo">
              {ROLES_DEMO.map(({ rol, titulo, icono: Icono, texto }) => (
                <li key={rol} className="rol-demo">
                  <Icono size={20} strokeWidth={1.5} className="rol-demo-icono" aria-hidden="true" />
                  <div className="rol-demo-texto">
                    <h2>{titulo}</h2>
                    <p>{texto}</p>
                  </div>
                  <button
                    type="button"
                    className="boton boton-principal"
                    disabled={Boolean(enviando)}
                    onClick={() => probar(() => entrarDemo(rol), rol)}
                  >
                    {enviando === rol ? "Entrando…" : `Entrar como ${titulo.toLowerCase()}`}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {error && (
          <p className="mensaje-error" role="alert">
            {error}
          </p>
        )}

        <section aria-labelledby="t-form" className={modoDemo ? "ingreso-form ingreso-form-secundario" : "ingreso-form"}>
          <h2 id="t-form" className={modoDemo ? "ingreso-subtitulo" : "ingreso-titulo"}>
            {modoDemo ? "¿Tenés usuario? Ingresá" : "Ingresá"}
          </h2>
          <form onSubmit={enviarFormulario} noValidate>
            <label className="campo">
              <span>Usuario</span>
              <input
                autoComplete="username"
                value={datos.usuario}
                onChange={(e) => setDatos({ ...datos, usuario: e.target.value })}
                required
              />
            </label>
            <label className="campo">
              <span>Contraseña</span>
              <input
                type="password"
                autoComplete="current-password"
                value={datos.contrasena}
                onChange={(e) => setDatos({ ...datos, contrasena: e.target.value })}
                required
              />
            </label>
            <button type="submit" className="boton boton-secundario" disabled={Boolean(enviando)}>
              {enviando === "formulario" ? "Ingresando…" : "Ingresar"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
