import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./componentes/Layout.jsx";
import EnConstruccion from "./paginas/EnConstruccion.jsx";
import Ingresar from "./paginas/Ingresar.jsx";
import { INICIO_POR_ROL, SesionProvider, usarSesion } from "./sesion.jsx";

// Deja pasar solo si hay sesión y el rol está permitido. Si no, manda al ingreso o a su pantalla de inicio.
// Ojo: esto es solo para la navegación. Los permisos de verdad los controla el servidor en cada pedido.
function Protegida({ roles, children }) {
  const { cargando, usuario } = usarSesion();
  if (cargando) return <p className="cargando">Cargando…</p>;
  if (!usuario) return <Navigate to="/ingresar" replace />;
  if (roles && !roles.includes(usuario.rol)) return <Navigate to={INICIO_POR_ROL[usuario.rol]} replace />;
  return children;
}

function Inicio() {
  const { cargando, usuario } = usarSesion();
  if (cargando) return <p className="cargando">Cargando…</p>;
  return <Navigate to={usuario ? INICIO_POR_ROL[usuario.rol] : "/ingresar"} replace />;
}

const TODOS = ["solicitante", "tecnico", "supervisor"];
const EQUIPO = ["tecnico", "supervisor"];

export default function App() {
  return (
    <SesionProvider>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/ingresar" element={<Ingresar />} />
        <Route
          element={
            <Protegida roles={TODOS}>
              <Layout />
            </Protegida>
          }
        >
          <Route path="/mis-tickets" element={<Protegida roles={["solicitante"]}><EnConstruccion titulo="Mis tickets" paso={4} /></Protegida>} />
          <Route path="/nuevo" element={<EnConstruccion titulo="Nuevo ticket" paso={4} />} />
          <Route path="/bandeja" element={<Protegida roles={EQUIPO}><EnConstruccion titulo="Bandeja" paso={5} /></Protegida>} />
          <Route path="/tablero" element={<Protegida roles={["supervisor"]}><EnConstruccion titulo="Tablero" paso={6} /></Protegida>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </SesionProvider>
  );
}
