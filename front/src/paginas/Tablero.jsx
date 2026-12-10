import { AlertTriangle } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { ChipPrioridad } from "../componentes/Chips.jsx";
import "./tablero.css";

// "1 h 34 min", "2 d 3 h"
function duracion(minutos) {
  if (minutos == null) return "—";
  if (minutos < 60) return `${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return minutos % 60 ? `${horas} h ${minutos % 60} min` : `${horas} h`;
  const d = Math.floor(horas / 24);
  return horas % 24 ? `${d} d ${horas % 24} h` : `${d} d`;
}

function Numero({ titulo, valor, detalle, alerta }) {
  return (
    <div className={alerta ? "numero numero-alerta" : "numero"}>
      <span className="numero-titulo">{titulo}</span>
      <span className="numero-valor">{valor}</span>
      {detalle && <span className="numero-detalle">{detalle}</span>}
    </div>
  );
}

// Barras horizontales de una sola serie: el nombre y el número van como texto, la barra solo acompaña
function Barras({ filas, etiqueta }) {
  const maximo = Math.max(1, ...filas.map((f) => f.cantidad));
  return (
    <ul className="barras">
      {filas.map((f) => (
        <li key={f.clave} className="barra-fila" title={`${f.nombre}: ${f.cantidad} ${etiqueta}`}>
          <span className="barra-nombre">{f.nombreVisible ?? f.nombre}</span>
          <span className="barra-pista" aria-hidden="true">
            <span className="barra" style={{ width: `${(f.cantidad / maximo) * 100}%` }} />
          </span>
          <span className="barra-valor">{f.cantidad}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Tablero() {
  const [dias, setDias] = useState(30);
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/tablero?dias=${dias}`)
      .then((d) => {
        setDatos(d);
        setError("");
      })
      .catch((e) => setError(e.message));
  }, [dias]);

  return (
    <section className="pagina">
      <div className="pagina-encabezado">
        <h1 className="pagina-titulo">Tablero</h1>
        <div className="filtros" role="group" aria-label="Período">
          {[7, 30].map((d) => (
            <button key={d} type="button" className="filtro" aria-pressed={dias === d} onClick={() => setDias(d)}>
              Últimos {d} días
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mensaje-error" role="alert">{error}</p>}
      {!datos && !error && <p className="cargando">Cargando el tablero…</p>}

      {datos && (
        <>
          <section aria-labelledby="t-ahora" className="tablero-bloque">
            <h2 id="t-ahora" className="tablero-subtitulo">Ahora</h2>
            <div className="numeros">
              <Numero
                titulo="Sin tomar"
                valor={datos.ahora.sinTomar}
                detalle={datos.ahora.esperaMasLargaMin != null ? `El más viejo espera hace ${duracion(datos.ahora.esperaMasLargaMin)}` : "Nadie esperando"}
                alerta={datos.ahora.sinTomar > 0 && datos.ahora.esperaMasLargaMin > 240}
              />
              <Numero titulo="Pendientes" valor={datos.ahora.pendientes} detalle="Incluye asignados sin empezar" />
              <Numero titulo="En resolución" valor={datos.ahora.enResolucion} />
              <Numero titulo="Urgentes abiertos" valor={datos.ahora.urgentesAbiertos} alerta={datos.ahora.urgentesAbiertos > 0} />
            </div>
            {datos.ahora.urgentesAbiertos > 0 && (
              <p className="aviso-urgente">
                <AlertTriangle size={16} aria-hidden="true" />
                Hay {datos.ahora.urgentesAbiertos === 1 ? "un ticket urgente abierto" : `${datos.ahora.urgentesAbiertos} tickets urgentes abiertos`}.{" "}
                <Link to="/bandeja">Ver en la bandeja</Link>
              </p>
            )}
          </section>

          <section aria-labelledby="t-periodo" className="tablero-bloque">
            <h2 id="t-periodo" className="tablero-subtitulo">Últimos {datos.dias} días</h2>
            <div className="numeros">
              <Numero titulo="Tickets nuevos" valor={datos.periodo.creados} />
              <Numero titulo="Resueltos" valor={datos.periodo.resueltos} detalle={`${datos.periodo.resueltosHoy} hoy`} />
              <Numero titulo="Primera respuesta" valor={duracion(datos.periodo.primeraRespuestaMin)} detalle="Promedio hasta que alguien lo toma" />
              <Numero titulo="Resolución" valor={duracion(datos.periodo.resolucionMin)} detalle="Promedio desde que se crea hasta que se resuelve" />
            </div>
          </section>

          <div className="tablero-grilla">
            <section className="panel" aria-labelledby="t-tipo">
              <h2 id="t-tipo">Tickets nuevos por tipo</h2>
              <Barras etiqueta="tickets" filas={datos.periodo.porTipo.map((f) => ({ clave: f.tipo, nombre: f.tipo, cantidad: f.cantidad }))} />
            </section>

            <section className="panel" aria-labelledby="t-prioridad">
              <h2 id="t-prioridad">Abiertos por prioridad</h2>
              <Barras
                etiqueta="abiertos"
                filas={datos.ahora.porPrioridad.map((f) => ({
                  clave: f.prioridad,
                  nombre: f.prioridad,
                  nombreVisible: <ChipPrioridad prioridad={f.prioridad} />,
                  cantidad: f.cantidad,
                }))}
              />
            </section>
          </div>

          <section className="panel" aria-labelledby="t-tecnicos">
            <h2 id="t-tecnicos">Por técnico</h2>
            <div className="tabla-contenedor-simple">
              <table className="tabla-simple">
                <thead>
                  <tr>
                    <th scope="col">Técnico</th>
                    <th scope="col" className="num">Abiertos ahora</th>
                    <th scope="col" className="num">Resueltos ({datos.dias} días)</th>
                    <th scope="col" className="num">Resolución promedio</th>
                  </tr>
                </thead>
                <tbody>
                  {datos.porTecnico.map((t) => (
                    <tr key={t.id}>
                      <th scope="row">{t.nombre}</th>
                      <td className="num">{t.abiertos}</td>
                      <td className="num">{t.resueltos}</td>
                      <td className="num">{duracion(t.resolucionMin)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </section>
  );
}
