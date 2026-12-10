import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { ChipPrioridad } from "../componentes/Chips.jsx";
import { AYUDA_PRIORIDAD, iconoDeTipo } from "../formato.js";
import "./nuevo-ticket.css";

const PRIORIDADES = ["baja", "media", "alta", "urgente"];

// Primero se elige el tipo de incidencia, después se cuenta qué pasa y qué tan urgente es
export default function NuevoTicket() {
  const navegar = useNavigate();
  const [tipos, setTipos] = useState([]);
  const [datos, setDatos] = useState({ tipoId: null, titulo: "", descripcion: "", prioridad: "media" });
  const [errores, setErrores] = useState({});
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    api("/tickets/tipos")
      .then(setTipos)
      .catch((e) => setError(e.message));
  }, []);

  const cambiar = (campo, valor) => {
    setDatos((d) => ({ ...d, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  async function enviar(evento) {
    evento.preventDefault();
    // Avisos rápidos en la página; las reglas de verdad las controla el servidor
    const faltan = {};
    if (!datos.tipoId) faltan.tipoId = "Elegí el tipo de incidencia.";
    if (datos.titulo.trim().length < 5) faltan.titulo = "Contá en pocas palabras qué pasa (mínimo 5 letras).";
    if (datos.descripcion.trim().length < 10) faltan.descripcion = "Contá un poco más qué te pasa (mínimo 10 letras).";
    if (Object.keys(faltan).length) {
      setErrores(faltan);
      return;
    }

    setEnviando(true);
    setError("");
    try {
      const { id } = await api("/tickets", { metodo: "POST", cuerpo: datos });
      navegar(`/tickets/${id}`, { state: { creado: true } });
    } catch (e) {
      setError(e.message);
      setErrores(Object.fromEntries(e.campos.map((c) => [c.campo, c.mensaje])));
      setEnviando(false);
    }
  }

  return (
    <section className="pagina pagina-angosta">
      <Link to="/mis-tickets" className="volver">
        <ArrowLeft size={16} aria-hidden="true" />
        Mis tickets
      </Link>
      <h1 className="pagina-titulo">Nuevo ticket</h1>

      <form className="formulario-ticket" onSubmit={enviar} noValidate>
        <fieldset className="grupo" aria-describedby={errores.tipoId ? "error-tipo" : undefined}>
          <legend>1. ¿Qué tipo de problema es?</legend>
          <div className="tipos">
            {tipos.map((t) => {
              const Icono = iconoDeTipo(t.nombre);
              return (
                <label key={t.id} className="tipo">
                  <input
                    type="radio"
                    name="tipo"
                    value={t.id}
                    checked={datos.tipoId === t.id}
                    onChange={() => cambiar("tipoId", t.id)}
                  />
                  <Icono size={20} strokeWidth={1.5} aria-hidden="true" />
                  <span>{t.nombre}</span>
                </label>
              );
            })}
          </div>
          {errores.tipoId && <p id="error-tipo" className="campo-error">{errores.tipoId}</p>}
        </fieldset>

        <fieldset className="grupo">
          <legend>2. Contanos qué pasa</legend>
          <label className="campo">
            <span>Título</span>
            <input
              value={datos.titulo}
              maxLength={120}
              placeholder="Por ejemplo: la impresora no imprime"
              aria-invalid={Boolean(errores.titulo)}
              aria-describedby={errores.titulo ? "error-titulo" : undefined}
              onChange={(e) => cambiar("titulo", e.target.value)}
            />
            {errores.titulo && <span id="error-titulo" className="campo-error">{errores.titulo}</span>}
          </label>
          <label className="campo">
            <span>Descripción</span>
            <textarea
              rows={5}
              value={datos.descripcion}
              maxLength={2000}
              placeholder="Qué estabas haciendo, qué mensaje aparece y desde cuándo pasa."
              aria-invalid={Boolean(errores.descripcion)}
              aria-describedby={errores.descripcion ? "error-descripcion" : undefined}
              onChange={(e) => cambiar("descripcion", e.target.value)}
            />
            {errores.descripcion && <span id="error-descripcion" className="campo-error">{errores.descripcion}</span>}
          </label>
        </fieldset>

        <fieldset className="grupo">
          <legend>3. ¿Qué tan urgente es?</legend>
          <div className="prioridades">
            {PRIORIDADES.map((p) => (
              <label key={p} className="prioridad-opcion">
                <input type="radio" name="prioridad" value={p} checked={datos.prioridad === p} onChange={() => cambiar("prioridad", p)} />
                <ChipPrioridad prioridad={p} />
                <span className="prioridad-ayuda">{AYUDA_PRIORIDAD[p]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {error && <p className="mensaje-error" role="alert">{error}</p>}

        <div className="acciones">
          <button type="submit" className="boton boton-principal" disabled={enviando}>
            {enviando ? "Enviando…" : "Enviar ticket"}
          </button>
          <Link to="/mis-tickets" className="boton boton-secundario">
            Cancelar
          </Link>
        </div>
      </form>
    </section>
  );
}
