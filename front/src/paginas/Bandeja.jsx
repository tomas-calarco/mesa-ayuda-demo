import { Plus, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { ChipEstado, ChipPrioridad, Cuando } from "../componentes/Chips.jsx";
import { iconoDeTipo, numeroTicket, PRIORIDADES } from "../formato.js";
import "./bandeja.css";
import "./tickets.css";

const VISTAS = [
  { id: "sin_tomar", texto: "Sin tomar" },
  { id: "mios", texto: "Mis tickets" },
  { id: "abiertos", texto: "Todos los abiertos" },
  { id: "resueltos", texto: "Resueltos" },
];

const VACIOS = {
  sin_tomar: "No hay tickets esperando. Buen momento para un café.",
  mios: "No tenés tickets en curso. Tomá uno de \"Sin tomar\".",
  abiertos: "No hay tickets abiertos.",
  resueltos: "Todavía no hay tickets resueltos.",
};

export default function Bandeja() {
  const navegar = useNavigate();
  const [vista, setVista] = useState(() => sessionStorage.getItem("bandeja-vista") ?? "sin_tomar");
  const [filtros, setFiltros] = useState({ tipo: "", prioridad: "", q: "" });
  const [busqueda, setBusqueda] = useState("");
  const [tipos, setTipos] = useState([]);
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState("");
  const [tomando, setTomando] = useState(null);

  useEffect(() => {
    api("/tickets/tipos").then(setTipos).catch(() => {});
  }, []);

  const cargar = useCallback(async () => {
    const parametros = new URLSearchParams({ vista });
    for (const [clave, valor] of Object.entries(filtros)) if (valor) parametros.set(clave, valor);
    try {
      setDatos(await api(`/tickets/bandeja?${parametros}`));
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, [vista, filtros]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // La búsqueda se manda cuando dejás de escribir un momento
  useEffect(() => {
    const espera = setTimeout(() => setFiltros((f) => (f.q === busqueda ? f : { ...f, q: busqueda })), 300);
    return () => clearTimeout(espera);
  }, [busqueda]);

  function cambiarVista(id) {
    setVista(id);
    sessionStorage.setItem("bandeja-vista", id);
  }

  async function tomar(id) {
    setTomando(id);
    try {
      await api(`/tickets/${id}/tomar`, { metodo: "POST", cuerpo: {} });
      navegar(`/tickets/${id}`);
    } catch (e) {
      setError(e.message);
      setTomando(null);
      cargar();
    }
  }

  const tickets = datos?.tickets ?? [];

  return (
    <section className="pagina">
      <div className="pagina-encabezado">
        <h1 className="pagina-titulo">Bandeja</h1>
        <Link to="/nuevo" className="boton boton-secundario">
          <Plus size={18} aria-hidden="true" />
          Cargar ticket
        </Link>
      </div>

      <div className="filtros" role="group" aria-label="Vista">
        {VISTAS.map((v) => (
          <button key={v.id} type="button" className="filtro" aria-pressed={vista === v.id} onClick={() => cambiarVista(v.id)}>
            {v.texto}
            {datos?.cuentas[v.id] != null && <span className="filtro-cuenta">{datos.cuentas[v.id]}</span>}
          </button>
        ))}
      </div>

      <div className="barra-filtros">
        <label className="buscador">
          <Search size={16} aria-hidden="true" />
          <span className="solo-lectores">Buscar</span>
          <input
            type="search"
            placeholder="Buscar por número, título o persona"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </label>
        <label className="campo campo-en-linea">
          <span className="solo-lectores">Tipo</span>
          <select value={filtros.tipo} onChange={(e) => setFiltros({ ...filtros, tipo: e.target.value })}>
            <option value="">Todos los tipos</option>
            {tipos.map((t) => (
              <option key={t.id} value={t.id}>{t.nombre}</option>
            ))}
          </select>
        </label>
        <label className="campo campo-en-linea">
          <span className="solo-lectores">Prioridad</span>
          <select value={filtros.prioridad} onChange={(e) => setFiltros({ ...filtros, prioridad: e.target.value })}>
            <option value="">Todas las prioridades</option>
            {Object.entries(PRIORIDADES).map(([id, texto]) => (
              <option key={id} value={id}>{texto}</option>
            ))}
          </select>
        </label>
      </div>

      {error && <p className="mensaje-error" role="alert">{error}</p>}
      {!datos && !error && <p className="cargando">Cargando la bandeja…</p>}
      {datos && tickets.length === 0 && (
        <div className="vacio">{filtros.q || filtros.tipo || filtros.prioridad ? "Ningún ticket coincide con los filtros." : VACIOS[vista]}</div>
      )}

      {tickets.length > 0 && (
        <div className="tabla-contenedor">
          <table className="tabla-bandeja">
            <thead>
              <tr>
                <th scope="col">N°</th>
                <th scope="col">Ticket</th>
                <th scope="col">Tipo</th>
                <th scope="col">Prioridad</th>
                <th scope="col">Estado</th>
                <th scope="col">Técnico</th>
                <th scope="col">{vista === "resueltos" ? "Resuelto" : "Creado"}</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => {
                const Icono = iconoDeTipo(t.tipo.nombre);
                return (
                  <tr key={t.id}>
                    <td className="mono celda-numero">
                      {t.novedad && <span className="punto-novedad" title="Tiene novedades" />}
                      {numeroTicket(t.id)}
                    </td>
                    <td className="celda-ticket">
                      <Link to={`/tickets/${t.id}`} className={t.novedad ? "enlace-fila con-novedad" : "enlace-fila"}>
                        {t.titulo}
                        {t.novedad && <span className="solo-lectores"> (tiene novedades)</span>}
                      </Link>
                      <span className="celda-sub">
                        {t.solicitante.nombre}
                        {t.solicitante.area ? ` · ${t.solicitante.area}` : ""}
                      </span>
                    </td>
                    <td className="celda-tipo">
                      <Icono size={14} strokeWidth={1.5} aria-hidden="true" />
                      {t.tipo.nombre}
                    </td>
                    <td><ChipPrioridad prioridad={t.prioridad} /></td>
                    <td><ChipEstado estado={t.estado} /></td>
                    <td className="celda-tecnico">
                      {t.tecnico ? (
                        t.tecnico.nombre
                      ) : (
                        <button
                          type="button"
                          className="boton boton-secundario boton-chico"
                          disabled={tomando === t.id}
                          onClick={() => tomar(t.id)}
                        >
                          {tomando === t.id ? "Tomando…" : "Tomar"}
                        </button>
                      )}
                    </td>
                    <td className="celda-fecha">
                      <Cuando fecha={vista === "resueltos" ? t.resuelto : t.creado} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
