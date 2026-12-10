import { CheckCircle2, Hand, Play, RotateCcw, UserRoundCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api.js";
import { PRIORIDADES } from "../formato.js";

// Panel de acciones del técnico y el supervisor en el detalle del ticket.
// La página solo muestra los botones que corresponden; el servidor vuelve a controlar cada permiso.
export default function AccionesTicket({ ticket, usuario, alCambiar }) {
  const [enviando, setEnviando] = useState(null);
  const [error, setError] = useState("");
  const [tecnicos, setTecnicos] = useState([]);
  const [elegido, setElegido] = useState("");
  const esSupervisor = usuario.rol === "supervisor";

  // Solo el supervisor asigna: le traemos la lista de técnicos
  useEffect(() => {
    if (esSupervisor) api("/tickets/tecnicos").then(setTecnicos).catch(() => {});
  }, [esSupervisor]);

  const esMio = ticket.tecnico?.id === usuario.id;
  const puedeModificar = usuario.rol === "supervisor" || esMio;
  const sinTecnico = !ticket.tecnico;

  async function hacer(clave, ruta, metodo, cuerpo = {}) {
    setEnviando(clave);
    setError("");
    try {
      await api(`/tickets/${ticket.id}${ruta}`, { metodo, cuerpo });
      await alCambiar();
    } catch (e) {
      setError(e.message);
    } finally {
      setEnviando(null);
    }
  }

  const tomar = () => hacer("tomar", "/tomar", "POST");
  const cambiarEstado = (estado) => hacer(estado, "/estado", "PATCH", { estado });
  const asignar = async () => {
    await hacer("asignar", "/asignar", "POST", { tecnicoId: Number(elegido) });
    setElegido("");
  };
  const cambiarPrioridad = (prioridad) => hacer("prioridad", "/prioridad", "PATCH", { prioridad });

  return (
    <section className="panel panel-acciones">
      <h2>Acciones</h2>

      {ticket.estado !== "resuelto" && sinTecnico && (
        <>
          <p className="panel-texto">Nadie tomó este ticket todavía.</p>
          <button type="button" className="boton boton-principal" disabled={Boolean(enviando)} onClick={tomar}>
            <Hand size={16} aria-hidden="true" />
            {enviando === "tomar" ? "Tomando…" : "Tomar ticket"}
          </button>
        </>
      )}

      {ticket.estado === "pendiente" && esMio && (
        <>
          <p className="panel-texto">Te asignaron este ticket.</p>
          <button type="button" className="boton boton-principal" disabled={Boolean(enviando)} onClick={tomar}>
            <Play size={16} aria-hidden="true" />
            {enviando === "tomar" ? "Empezando…" : "Empezar a resolverlo"}
          </button>
        </>
      )}

      {ticket.estado === "pendiente" && !sinTecnico && !esMio && usuario.rol === "supervisor" && (
        <button type="button" className="boton boton-secundario" disabled={Boolean(enviando)} onClick={() => cambiarEstado("en_resolucion")}>
          <Play size={16} aria-hidden="true" />
          Pasar a en resolución
        </button>
      )}

      {ticket.estado === "en_resolucion" && puedeModificar && (
        <button type="button" className="boton boton-principal" disabled={Boolean(enviando)} onClick={() => cambiarEstado("resuelto")}>
          <CheckCircle2 size={16} aria-hidden="true" />
          {enviando === "resuelto" ? "Guardando…" : "Marcar como resuelto"}
        </button>
      )}

      {ticket.estado === "resuelto" && puedeModificar && (
        <button type="button" className="boton boton-secundario" disabled={Boolean(enviando)} onClick={() => cambiarEstado("en_resolucion")}>
          <RotateCcw size={16} aria-hidden="true" />
          {enviando === "en_resolucion" ? "Reabriendo…" : "Reabrir ticket"}
        </button>
      )}

      {!sinTecnico && !puedeModificar && (
        <p className="panel-texto">Este ticket lo tiene {ticket.tecnico.nombre}. Podés dejarle una nota.</p>
      )}

      {esSupervisor && ticket.estado !== "resuelto" && (
        <div className="asignar">
          <label className="campo">
            <span>{sinTecnico ? "Asignar a" : "Reasignar a"}</span>
            <select value={elegido} disabled={Boolean(enviando)} onChange={(e) => setElegido(e.target.value)}>
              <option value="">Elegí un técnico</option>
              {tecnicos
                .filter((t) => t.id !== ticket.tecnico?.id)
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nombre}
                    {t.id === usuario.id ? " (yo)" : ""}
                  </option>
                ))}
            </select>
          </label>
          <button type="button" className="boton boton-secundario" disabled={!elegido || Boolean(enviando)} onClick={asignar}>
            <UserRoundCheck size={16} aria-hidden="true" />
            {enviando === "asignar" ? "Asignando…" : "Asignar"}
          </button>
        </div>
      )}

      {(sinTecnico || puedeModificar) && ticket.estado !== "resuelto" && (
        <label className="campo">
          <span>Prioridad</span>
          <select value={ticket.prioridad} disabled={Boolean(enviando)} onChange={(e) => cambiarPrioridad(e.target.value)}>
            {Object.entries(PRIORIDADES).map(([id, texto]) => (
              <option key={id} value={id}>{texto}</option>
            ))}
          </select>
        </label>
      )}

      {error && <p className="mensaje-error" role="alert">{error}</p>}
    </section>
  );
}
