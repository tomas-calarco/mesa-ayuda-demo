import { Ticket } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "./api.js";
import "./paginas/muestra.css";

// Página provisoria del paso 2: muestra los estilos del DESIGN.md y si la API responde.
// En los próximos pasos se reemplaza por el ingreso, las pantallas del solicitante, la bandeja y el tablero.
export default function App() {
  const [apiAnda, setApiAnda] = useState(null);

  useEffect(() => {
    api("/salud")
      .then(() => setApiAnda(true))
      .catch(() => setApiAnda(false));
  }, []);

  return (
    <main className="muestra">
      <header className="muestra-encabezado">
        <Ticket size={24} strokeWidth={1.5} aria-hidden="true" />
        <h1>Incidencias</h1>
      </header>
      <p className="muestra-texto">Base del proyecto lista. Esta página es provisoria: muestra los estilos del DESIGN.md.</p>

      <section className="muestra-tarjeta" aria-labelledby="t-estados">
        <h2 id="t-estados">Estados y prioridades</h2>
        <div className="muestra-fila">
          <span className="chip chip-punto estado-pendiente">Pendiente</span>
          <span className="chip chip-punto estado-en_resolucion">En resolución</span>
          <span className="chip chip-punto estado-resuelto">Resuelto</span>
        </div>
        <div className="muestra-fila">
          <span className="chip prioridad-urgente">Urgente</span>
          <span className="chip prioridad-alta">Alta</span>
          <span className="chip prioridad-media">Media</span>
          <span className="chip prioridad-baja">Baja</span>
        </div>
      </section>

      <section className="muestra-tarjeta" aria-labelledby="t-botones">
        <h2 id="t-botones">Botones</h2>
        <div className="muestra-fila">
          <button className="boton boton-principal">Crear ticket</button>
          <button className="boton boton-secundario">Cancelar</button>
          <button className="boton boton-silencioso">Ver historial</button>
          <button className="boton boton-principal" disabled>
            Deshabilitado
          </button>
        </div>
      </section>

      <p className="muestra-texto">
        API:{" "}
        {apiAnda === null ? "revisando…" : apiAnda ? "responde bien." : "no responde (¿está corriendo npm run dev en back/?)."}
      </p>
    </main>
  );
}
