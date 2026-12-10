import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { ChipEstado, ChipPrioridad, Cuando } from "../componentes/Chips.jsx";
import { iconoDeTipo, numeroTicket } from "../formato.js";
import "./tickets.css";

const FILTROS = [
  { id: "abiertos", texto: "Abiertos", cumple: (t) => t.estado !== "resuelto" },
  { id: "resueltos", texto: "Resueltos", cumple: (t) => t.estado === "resuelto" },
  { id: "todos", texto: "Todos", cumple: () => true },
];

// Quién lo está viendo, en palabras del solicitante
function textoTecnico(t) {
  if (t.estado === "resuelto") return t.tecnico ? `Lo resolvió ${t.tecnico.nombre}` : "Resuelto";
  if (!t.tecnico) return "Esperando que lo tome un técnico";
  return t.estado === "pendiente" ? `Asignado a ${t.tecnico.nombre}` : `Lo está viendo ${t.tecnico.nombre}`;
}

export default function MisTickets() {
  const [tickets, setTickets] = useState(null);
  const [error, setError] = useState("");
  const [filtro, setFiltro] = useState("abiertos");

  useEffect(() => {
    api("/tickets/mios")
      .then(setTickets)
      .catch((e) => setError(e.message));
  }, []);

  const { cumple } = FILTROS.find((f) => f.id === filtro);
  const visibles = tickets?.filter(cumple) ?? [];

  return (
    <section className="pagina">
      <div className="pagina-encabezado">
        <h1 className="pagina-titulo">Mis tickets</h1>
        <Link to="/nuevo" className="boton boton-principal">
          <Plus size={18} aria-hidden="true" />
          Nuevo ticket
        </Link>
      </div>

      <div className="filtros" role="group" aria-label="Mostrar">
        {FILTROS.map((f) => (
          <button
            key={f.id}
            type="button"
            className="filtro"
            aria-pressed={filtro === f.id}
            onClick={() => setFiltro(f.id)}
          >
            {f.texto}
            {tickets && <span className="filtro-cuenta">{tickets.filter(f.cumple).length}</span>}
          </button>
        ))}
      </div>

      {error && <p className="mensaje-error" role="alert">{error}</p>}
      {!tickets && !error && <p className="cargando">Cargando tus tickets…</p>}

      {tickets && visibles.length === 0 && (
        <div className="vacio">
          {filtro === "abiertos" ? "No tenés tickets abiertos. Si algo no anda, creá uno nuevo." : "No hay tickets para mostrar."}
        </div>
      )}

      {visibles.length > 0 && (
        <ul className="lista-tickets">
          {visibles.map((t) => {
            const Icono = iconoDeTipo(t.tipo.nombre);
            return (
              <li key={t.id}>
                <Link to={`/tickets/${t.id}`} className="ticket-fila">
                  <span className="ticket-numero mono">
                    {t.novedad && <span className="punto-novedad" title="Tiene novedades" />}
                    {numeroTicket(t.id)}
                  </span>
                  <span className={t.novedad ? "ticket-titulo con-novedad" : "ticket-titulo"}>
                    {t.titulo}
                    {t.novedad && <span className="solo-lectores"> (tiene novedades)</span>}
                  </span>
                  <span className="ticket-chips">
                    <ChipEstado estado={t.estado} />
                    <ChipPrioridad prioridad={t.prioridad} />
                  </span>
                  <span className="ticket-meta">
                    <span className="ticket-tipo">
                      <Icono size={14} strokeWidth={1.5} aria-hidden="true" />
                      {t.tipo.nombre}
                    </span>
                    <span>{textoTecnico(t)}</span>
                    <span>
                      Actualizado <Cuando fecha={t.actualizado} />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
