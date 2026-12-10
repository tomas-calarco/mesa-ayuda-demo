import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { ChipPrioridad } from "../componentes/Chips.jsx";
import { AYUDA_PRIORIDAD, iconoDeTipo } from "../formato.js";
import "./nuevo-ticket.css";

const PRIORIDADES = ["baja", "media", "alta", "urgente"];

// Primero se elige el tipo de incidencia, después se cuenta qué pasa y qué tan urgente es.
// enNombreDeOtro: el técnico o el supervisor cargan un pedido que llegó por teléfono o por mensaje.
export default function NuevoTicket({ enNombreDeOtro = false }) {
  const navegar = useNavigate();
  const [tipos, setTipos] = useState([]);
  const [personas, setPersonas] = useState([]);
  const [pedido, setPedido] = useState({ solicitanteId: "", canal: "telefono", tomarlo: true });
  const [datos, setDatos] = useState({ tipoId: null, titulo: "", descripcion: "", prioridad: "media" });
  const [errores, setErrores] = useState({});
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    api("/tickets/tipos")
      .then(setTipos)
      .catch((e) => setError(e.message));
    if (enNombreDeOtro) {
      api("/tickets/personas")
        .then(setPersonas)
        .catch((e) => setError(e.message));
    }
  }, [enNombreDeOtro]);

  const cambiar = (campo, valor) => {
    setDatos((d) => ({ ...d, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  // Con teclado o lector de pantalla: el foco va al primer campo con error (después de que React lo marque)
  const llevarAlPrimerError = (formulario) => {
    requestAnimationFrame(() => {
      const campo = formulario.querySelector("[aria-invalid=true], .grupo-con-error input");
      campo?.focus();
      campo?.scrollIntoView({ block: "center" });
    });
  };

  const volver = enNombreDeOtro ? "/bandeja" : "/mis-tickets";

  async function enviar(evento) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    // Avisos rápidos en la página; las reglas de verdad las controla el servidor
    const faltan = {};
    if (enNombreDeOtro && !pedido.solicitanteId) faltan.solicitanteId = "Elegí quién hizo el pedido.";
    if (!datos.tipoId) faltan.tipoId = "Elegí el tipo de incidencia.";
    if (datos.titulo.trim().length < 5) faltan.titulo = "Contá en pocas palabras qué pasa (mínimo 5 letras).";
    if (datos.descripcion.trim().length < 10) faltan.descripcion = "Contá un poco más qué te pasa (mínimo 10 letras).";
    if (Object.keys(faltan).length) {
      setErrores(faltan);
      llevarAlPrimerError(formulario);
      return;
    }

    setEnviando(true);
    setError("");
    try {
      const cuerpo = enNombreDeOtro ? { ...datos, ...pedido, solicitanteId: Number(pedido.solicitanteId) } : datos;
      const { id } = await api("/tickets", { metodo: "POST", cuerpo });
      navegar(`/tickets/${id}`, { state: { creado: true } });
    } catch (e) {
      setError(e.message);
      setErrores(Object.fromEntries(e.campos.map((c) => [c.campo, c.mensaje])));
      setEnviando(false);
      llevarAlPrimerError(formulario);
    }
  }

  return (
    <section className="pagina pagina-angosta">
      <Link to={volver} className="volver">
        <ArrowLeft size={16} aria-hidden="true" />
        {enNombreDeOtro ? "Bandeja" : "Mis tickets"}
      </Link>
      <h1 className="pagina-titulo">{enNombreDeOtro ? "Cargar ticket" : "Nuevo ticket"}</h1>
      {enNombreDeOtro && (
        <p className="pagina-bajada">Para pedidos que llegaron por teléfono o por mensaje: queda a nombre de quien lo pidió.</p>
      )}

      <form className="formulario-ticket" onSubmit={enviar} noValidate>
        {enNombreDeOtro && (
          <fieldset className="grupo">
            <legend>¿Quién lo pide?</legend>
            <label className="campo">
              <span>Persona</span>
              <select
                value={pedido.solicitanteId}
                aria-invalid={Boolean(errores.solicitanteId)}
                aria-describedby={errores.solicitanteId ? "error-solicitante" : undefined}
                onChange={(e) => {
                  setPedido({ ...pedido, solicitanteId: e.target.value });
                  setErrores((x) => ({ ...x, solicitanteId: undefined }));
                }}
              >
                <option value="">Elegí una persona</option>
                {personas.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                    {p.area ? ` · ${p.area}` : ""}
                  </option>
                ))}
              </select>
              {errores.solicitanteId && <span id="error-solicitante" className="campo-error">{errores.solicitanteId}</span>}
            </label>
            <div className="campo" role="radiogroup" aria-label="¿Por dónde llegó?">
              <span>¿Por dónde llegó?</span>
              <div className="opciones-en-linea">
                {[
                  ["telefono", "Llamado al interno"],
                  ["mensaje", "Mensaje"],
                ].map(([id, texto]) => (
                  <label key={id} className="check">
                    <input type="radio" name="canal" checked={pedido.canal === id} onChange={() => setPedido({ ...pedido, canal: id })} />
                    {texto}
                  </label>
                ))}
              </div>
            </div>
            <label className="check">
              <input type="checkbox" checked={pedido.tomarlo} onChange={(e) => setPedido({ ...pedido, tomarlo: e.target.checked })} />
              Lo tomo yo (queda en resolución a mi nombre)
            </label>
          </fieldset>
        )}

        <fieldset className={errores.tipoId ? "grupo grupo-con-error" : "grupo"} aria-describedby={errores.tipoId ? "error-tipo" : undefined}>
          <legend>{enNombreDeOtro ? "¿Qué tipo de problema es?" : "1. ¿Qué tipo de problema es?"}</legend>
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
          <legend>{enNombreDeOtro ? "¿Qué pasa?" : "2. Contanos qué pasa"}</legend>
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
          <legend>{enNombreDeOtro ? "Prioridad" : "3. ¿Qué tan urgente es?"}</legend>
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
            {enviando ? "Enviando…" : enNombreDeOtro ? "Cargar ticket" : "Enviar ticket"}
          </button>
          <Link to={volver} className="boton boton-secundario">
            Cancelar
          </Link>
        </div>
      </form>
    </section>
  );
}
