# DESIGN.md · Incidencias

Sistema de tickets / mesa de ayuda para "Grupo Andes" (PLACEHOLDER, empresa inventada).
Es una herramienta de trabajo, no una landing: se usa todo el día, tiene que leerse rápido,
mostrar mucha información sin cansar y dejar clarísimo el estado de cada ticket.

**Dirección:** sobria y prolija, tipo herramienta interna bien hecha. Fondo claro, mucho
blanco, un solo color de marca (verde petróleo) y los colores fuertes reservados para
estados y prioridades, que es lo que el técnico tiene que ver de un vistazo.

> Nota: la dirección no sale de comparar sitios reales (UXKIN no está conectado).
> Sale de las reglas del skill y de cómo funcionan las mesas de ayuda.

## Color

Solo modo claro en la demo. Todos los pares de texto cumplen 4.5:1 o más.

### Neutros
| Token | Valor | Rol |
|---|---|---|
| `--color-text` | `#1B2430` | Texto principal y títulos (15.6:1 sobre blanco) |
| `--color-text-muted` | `#5B6675` | Texto secundario, fechas, etiquetas (5.8:1) |
| `--color-bg` | `#F5F6F8` | Fondo de la app (detrás de las tarjetas y tablas) |
| `--color-surface` | `#FFFFFF` | Tarjetas, tablas, paneles, formularios |
| `--color-surface-alt` | `#EEF0F3` | Fila al pasar el mouse, chips neutros, nota interna |
| `--color-border` | `#DDE1E6` | Bordes y divisores |
| `--color-border-strong` | `#B9C0C9` | Borde de inputs |

### Marca
| Token | Valor | Rol |
|---|---|---|
| `--color-primary` | `#0B6670` | Botones principales, links, pestaña activa, foco (6.7:1) |
| `--color-primary-hover` | `#08525A` | Hover del botón principal |
| `--color-primary-soft` | `#E3F1F2` | Fondo de elemento seleccionado en el menú |

No hay color de acento: el "color" de la app lo ponen los estados.

### Estados del ticket (chip con punto + texto)
| Estado | Texto | Fondo | Contraste |
|---|---|---|---|
| Pendiente | `#8A5A00` | `#FFF4DB` | 5.4:1 |
| En resolución | `#1F5FAD` | `#E8F0FB` | 5.5:1 |
| Resuelto | `#1C7A43` | `#E6F4EC` | 4.7:1 |

### Prioridad (texto + ícono, nunca solo color)
| Prioridad | Texto | Fondo |
|---|---|---|
| Urgente | `#B4261E` | `#FDECEA` |
| Alta | `#B04A00` | `#FFEFE3` |
| Media | `#5B6675` | `#EEF0F3` |
| Baja | `#5B6675` | transparente (solo texto) |

### Mensajes del sistema
- Éxito: usa los colores de "Resuelto".
- Error: `#B4261E` sobre `#FDECEA`.
- Aviso: usa los colores de "Pendiente".

## Tipografía

- **IBM Plex Sans** (licencia libre, Google Fonts) para todo: técnica, muy legible en tamaños chicos
  y con números claros.
- **IBM Plex Mono** solo para el número de ticket (`#1042`) y horarios en el historial.
- Pesos: 400 (texto), 500 (etiquetas, botones, celdas destacadas), 600 (títulos).

| Token | Tamaño / interlineado | Uso |
|---|---|---|
| `--text-xs` | 12px / 16px | Contadores, chips |
| `--text-sm` | 14px / 20px | Tablas, etiquetas, metadatos |
| `--text-base` | 16px / 24px | Texto de notas, descripción, formularios |
| `--text-lg` | 18px / 26px | Título del ticket en la lista |
| `--text-xl` | 22px / 30px | Título de página |
| `--text-2xl` | 28px / 36px | Números grandes del tablero |

Las tablas usan 14px (es una app densa); todo lo que se lee como texto corrido usa 16px.
Las notas tienen un ancho máximo de unos 70 caracteres.

## Espaciado

Escala de 4px: `4, 8, 12, 16, 24, 32, 48` (`--space-1` a `--space-7`).
- Padding de tarjeta: 16px (celular) / 24px (escritorio).
- Altura de fila de la tabla: 48px.
- Ancho máximo del contenido: 1200px. Detalle del ticket: columna principal + columna lateral de 300px.

## Forma y profundidad

- Radios: `--radius-sm` 4px (chips, inputs), `--radius-md` 8px (botones, tarjetas), `--radius-full` (punto de estado, avatar).
- Sombras: casi ninguna. Las tarjetas usan borde, no sombra.
  `--shadow-pop`: `0 4px 16px rgba(27, 36, 48, 0.12)` solo para menús desplegables y modales.

## Componentes

- **Botones:** principal (fondo primary, texto blanco), secundario (blanco con borde), silencioso
  (solo texto primary). Alto de 40px (44px en celular). Hover: un tono más oscuro.
  Foco: anillo de 2px `--color-primary` con separación de 2px. Deshabilitado: opacidad 50%.
- **Inputs y selects:** fondo blanco, borde `--color-border-strong`, label arriba siempre visible,
  error en rojo con texto debajo (nunca solo el borde rojo).
- **Chips de estado y prioridad:** según las tablas de arriba, siempre con texto.
- **Tabla de la bandeja (escritorio):** número, título + solicitante, tipo, prioridad, estado,
  técnico, antigüedad. Fila clickeable entera. **En celular se convierte en tarjetas**, una por ticket.
- **Detalle del ticket:** encabezado con número, título, estado y prioridad; debajo, la conversación
  (notas en orden de fecha) y al costado los datos (solicitante, canal, técnico, fechas) y el historial.
- **Nota interna:** fondo `--color-surface-alt` con borde izquierdo punteado y la etiqueta
  "Nota interna · solo técnicos", para que nunca se confunda con una nota que ve el solicitante.
- **Navegación:** barra lateral en escritorio (Mis tickets, Bandeja, Tablero según el rol, con
  contador de novedades); en celular, barra superior con menú.
- **Tablero:** fila de 4 números grandes (abiertos, en resolución, resueltos hoy, tiempo promedio),
  y debajo barras simples por tipo y por técnico.
- **Estados vacíos:** texto corto que diga qué hacer ("No tenés tickets abiertos. Creá uno si algo no anda.").

## Imágenes e íconos

- Íconos: **Lucide** (licencia libre), trazo de 1.5px, 16–20px. Nada de emojis como íconos.
- Sin fotos ni ilustraciones. Avatares: iniciales sobre `--color-surface-alt`.

## Para evitar

Degradados, glassmorphism, texto con degradado, todo centrado, sombras grandes en todo,
colores de estado usados como decoración.
