import { ArrowDown, ArrowUp, ChevronsUp, Minus } from "lucide-react";
import { ESTADOS, fechaCompleta, haceCuanto, PRIORIDADES } from "../formato.js";

export function ChipEstado({ estado }) {
  return <span className={`chip chip-punto estado-${estado}`}>{ESTADOS[estado]}</span>;
}

// La prioridad lleva ícono además del color, así se entiende sin ver colores
const ICONO_PRIORIDAD = { urgente: ChevronsUp, alta: ArrowUp, media: Minus, baja: ArrowDown };

export function ChipPrioridad({ prioridad }) {
  const Icono = ICONO_PRIORIDAD[prioridad];
  return (
    <span className={`chip prioridad-${prioridad}`}>
      <Icono size={12} strokeWidth={2} aria-hidden="true" />
      {PRIORIDADES[prioridad]}
    </span>
  );
}

export function Cuando({ fecha }) {
  return (
    <time dateTime={new Date(fecha).toISOString()} title={fechaCompleta(fecha)}>
      {haceCuanto(fecha)}
    </time>
  );
}
