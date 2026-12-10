import { ClipboardList, Inbox, LayoutDashboard, LogOut, Menu, Plus, Repeat, Ticket, X } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { NOMBRE_ROL, usarSesion } from "../sesion.jsx";
import "./layout.css";

// Qué ve cada rol en el menú
const MENU = {
  solicitante: [
    { a: "/mis-tickets", texto: "Mis tickets", icono: ClipboardList, novedades: true },
    { a: "/nuevo", texto: "Nuevo ticket", icono: Plus },
  ],
  tecnico: [
    { a: "/bandeja", texto: "Bandeja", icono: Inbox, novedades: true },
    { a: "/nuevo", texto: "Cargar ticket", icono: Plus },
  ],
  supervisor: [
    { a: "/bandeja", texto: "Bandeja", icono: Inbox, novedades: true },
    { a: "/nuevo", texto: "Cargar ticket", icono: Plus },
    { a: "/tablero", texto: "Tablero", icono: LayoutDashboard },
  ],
};

const iniciales = (nombre) =>
  nombre
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("");

export default function Layout() {
  const { usuario, modoDemo, salir } = usarSesion();
  const navegar = useNavigate();
  const { pathname } = useLocation();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [novedades, setNovedades] = useState(0);

  // Al cambiar de pantalla: se cierra el menú (celular) y se vuelve arriba de todo
  useEffect(() => {
    setMenuAbierto(false);
    window.scrollTo(0, 0);
    // Sin tiempo real: el contador se actualiza cada vez que cambiás de pantalla (o recargás)
    api("/tickets/novedades")
      .then((d) => setNovedades(d.cantidad))
      .catch(() => {});
  }, [pathname]);

  async function cerrarSesion() {
    await salir();
    navegar("/ingresar", { replace: true });
  }

  return (
    <div className="app">
      <aside className="lateral">
        <div className="lateral-barra">
          <div className="logo">
            <Ticket size={22} strokeWidth={1.5} aria-hidden="true" />
            <span>Incidencias</span>
          </div>
          {novedades > 0 && <span className="contador contador-barra" aria-hidden="true">{novedades}</span>}
          <button
            type="button"
            className="boton-menu"
            aria-expanded={menuAbierto}
            aria-controls="menu-principal"
            onClick={() => setMenuAbierto(!menuAbierto)}
          >
            {menuAbierto ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            <span className="solo-lectores">{menuAbierto ? "Cerrar menú" : "Abrir menú"}</span>
          </button>
        </div>

        <div id="menu-principal" className={menuAbierto ? "lateral-cuerpo abierto" : "lateral-cuerpo"}>
          <nav aria-label="Principal">
            <ul className="menu">
              {MENU[usuario.rol].map(({ a, texto, icono: Icono, novedades: conContador }) => (
                <li key={a}>
                  <NavLink to={a} className="menu-link">
                    <Icono size={18} strokeWidth={1.5} aria-hidden="true" />
                    {texto}
                    {conContador && novedades > 0 && (
                      <span className="contador">
                        {novedades}
                        <span className="solo-lectores"> {novedades === 1 ? "novedad" : "novedades"}</span>
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="usuario">
            <span className="avatar" aria-hidden="true">
              {iniciales(usuario.nombre)}
            </span>
            <div className="usuario-datos">
              <strong>{usuario.nombre}</strong>
              <span>
                {NOMBRE_ROL[usuario.rol]}
                {usuario.area ? ` · ${usuario.area}` : ""}
              </span>
            </div>
            <button type="button" className="boton boton-silencioso usuario-salir" onClick={cerrarSesion}>
              {usuario.cuentaDemo ? <Repeat size={16} aria-hidden="true" /> : <LogOut size={16} aria-hidden="true" />}
              {usuario.cuentaDemo ? "Cambiar de rol" : "Salir"}
            </button>
          </div>
        </div>
      </aside>

      <div className="principal">
        {modoDemo && usuario.cuentaDemo && (
          <p className="aviso-demo">
            Estás en la demo como <strong>{NOMBRE_ROL[usuario.rol].toLowerCase()}</strong>. Los datos son inventados y se
            reinician cada noche.
          </p>
        )}
        <main className="contenido">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
