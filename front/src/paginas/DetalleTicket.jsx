import { ArrowLeft, CheckCircle2, Lock } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { api } from "../api.js";
import AccionesTicket from "../componentes/AccionesTicket.jsx";
import { ChipEstado, ChipPrioridad, Cuando } from "../componentes/Chips.jsx";
import { CANALES, iconoDeTipo, numeroTicket } from "../formato.js";
import { NOMBRE_ROL, usarSesion } from "../sesion.jsx";
import "./detalle-ticket.css";

function FormularioNota({ ticketId, esEquipo, alGuardar }) {
  const [texto, setTexto] = useState("");
  const [interna, setInterna] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  async function enviar(evento) {
    evento.preventDefault();
    if (!texto.trim()) {
      setError("Escribí la nota.");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      await api(`/tickets/${ticketId}/notas`, { metodo: "POST", cuerpo: { texto, interna } });
      setTexto("");
      setInterna(false);
      await alGuardar();
    } catch (e) {
      setError(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className={interna ? "nota-form nota-form-interna" : "nota-form"} onSubmit={enviar} noValidate>
      <label className="campo">
        <span>{esEquipo ? "Agregar nota" : "Agregar un comentario"}</span>
        <textarea
          rows={3}
          maxLength={2000}
          value={texto}
          placeholder={esEquipo ? "Pedile un dato al solicitante o contale qué hiciste." : "Escribí acá lo que te pidieron o cualquier novedad."}
          onChange={(e) => setTexto(e.target.value)}
        />
      </label>
      {error && <p className="mensaje-error" role="alert">{error}</p>}
      <div className="nota-form-acciones">
        {esEquipo && (
          <label className="check">
            <input type="checkbox" checked={interna} onChange={(e) => setInterna(e.target.checked)} />
            Nota interna (el solicitante no la ve)
          </label>
        )}
        <button type="submit" className="boton boton-principal" disabled={enviando}>
          {enviando ? "Enviando…" : "Enviar"}
        </button>
      </div>
    </form>
  );
}

export default function DetalleTicket() {
  const { id } = useParams();
  const { state } = useLocation();
  const { usuario } = usarSesion();
  const esEquipo = usuario.rol !== "solicitante";
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try {
      setTicket(await api(`/tickets/${id}`));
    } catch (e) {
      setError(e.message);
    }
  }, [id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const volver = esEquipo ? { a: "/bandeja", texto: "Bandeja" } : { a: "/mis-tickets", texto: "Mis tickets" };

  if (error) {
    return (
      <section className="pagina">
        <Link to={volver.a} className="volver"><ArrowLeft size={16} aria-hidden="true" />{volver.texto}</Link>
        <p className="mensaje-error" role="alert">{error}</p>
      </section>
    );
  }
  if (!ticket) return <p className="cargando">Cargando ticket…</p>;

  const Icono = iconoDeTipo(ticket.tipo.nombre);
  const cargadoPorOtro = ticket.cargadoPor.id !== ticket.solicitante.id;
  const puedeEscribir = esEquipo || ticket.estado !== "resuelto";

  return (
    <section className="pagina">
      <Link to={volver.a} className="volver"><ArrowLeft size={16} aria-hidden="true" />{volver.texto}</Link>

      {state?.creado && (
        <p className="mensaje-exito" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          {esEquipo
            ? `Listo, cargaste el ticket ${numeroTicket(ticket.id)} a nombre de ${ticket.solicitante.nombre}.`
            : `Listo, tu ticket ${numeroTicket(ticket.id)} se envió a Sistemas. Te avisamos acá cuando haya novedades.`}
        </p>
      )}

      <header className="detalle-encabezado">
        <span className="mono detalle-numero">{numeroTicket(ticket.id)}</span>
        <h1 className="pagina-titulo">{ticket.titulo}</h1>
        <div className="detalle-chips">
          <ChipEstado estado={ticket.estado} />
          <ChipPrioridad prioridad={ticket.prioridad} />
          <span className="detalle-tipo"><Icono size={14} strokeWidth={1.5} aria-hidden="true" />{ticket.tipo.nombre}</span>
        </div>
      </header>

      <div className="detalle">
        <div className="conversacion">
          <h2 className="solo-lectores">Conversación</h2>
          <ol className="notas">
            <li className="nota nota-inicial">
              <div className="nota-cabecera">
                <strong>{ticket.solicitante.nombre}</strong>
                <span>
                  {cargadoPorOtro ? `Cargado por ${ticket.cargadoPor.nombre} · ` : ""}
                  <Cuando fecha={ticket.creado} />
                </span>
              </div>
              <p className="nota-texto">{ticket.descripcion}</p>
            </li>
            {ticket.notas.map((n) => (
              <li key={n.id} className={n.interna ? "nota nota-interna" : n.autor.rol === "solicitante" ? "nota" : "nota nota-equipo"}>
                <div className="nota-cabecera">
                  <strong>{n.autor.nombre}</strong>
                  {n.autor.rol !== "solicitante" && <span className="nota-rol">{NOMBRE_ROL[n.autor.rol]}</span>}
                  <span><Cuando fecha={n.creado} /></span>
                </div>
                {n.interna && (
                  <p className="nota-etiqueta"><Lock size={12} aria-hidden="true" /> Nota interna · solo técnicos</p>
                )}
                <p className="nota-texto">{n.texto}</p>
              </li>
            ))}
          </ol>

          {puedeEscribir ? (
            <FormularioNota ticketId={ticket.id} esEquipo={esEquipo} alGuardar={cargar} />
          ) : (
            <div className="vacio">Este ticket está resuelto. Si el problema sigue, <Link to="/nuevo">creá uno nuevo</Link>.</div>
          )}
        </div>

        <aside className="detalle-lateral">
          {esEquipo && <AccionesTicket ticket={ticket} usuario={usuario} alCambiar={cargar} />}

          <section className="panel">
            <h2>Datos</h2>
            <dl className="datos">
              <dt>Solicitante</dt>
              <dd>{ticket.solicitante.nombre}{ticket.solicitante.area ? ` · ${ticket.solicitante.area}` : ""}</dd>
              <dt>Técnico</dt>
              <dd>{ticket.tecnico ? ticket.tecnico.nombre : "Sin asignar"}</dd>
              <dt>Llegó por</dt>
              <dd>{CANALES[ticket.canal]}</dd>
              <dt>Creado</dt>
              <dd><Cuando fecha={ticket.creado} /></dd>
              {ticket.resuelto && (
                <>
                  <dt>Resuelto</dt>
                  <dd><Cuando fecha={ticket.resuelto} /></dd>
                </>
              )}
            </dl>
          </section>

          <section className="panel">
            <h2>Historial</h2>
            <ol className="historial">
              {ticket.eventos.map((e) => (
                <li key={e.id}>
                  <span className="historial-texto"><strong>{e.autor.nombre}</strong> {e.detalle.charAt(0).toLowerCase() + e.detalle.slice(1)}</span>
                  <span className="historial-hora mono"><Cuando fecha={e.creado} /></span>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </section>
  );
}
