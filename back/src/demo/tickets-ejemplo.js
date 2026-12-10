// Tickets inventados para la demo (PLACEHOLDER). Siempre son los mismos, así la demo se ve igual cada día.
// Los tiempos son relativos al momento del reinicio:
// - h: hace cuántas horas se creó
// - tomado / inicio / resuelto: cuántos minutos después de creado lo tomaron, lo empezaron (si lo asignó el supervisor) y lo cerraron
// - notas[].min: cuántos minutos después de creado se escribió
// - asigno: el supervisor se lo asignó al técnico (si no, el técnico lo tomó solo)
// - canal telefono / mensaje: lo cargó el técnico (cargo) en nombre del solicitante
// - priAntes: la prioridad que puso el solicitante, antes de que el técnico la cambiara
// - novedad: el solicitante todavía no vio la última nota (para mostrar el contador de novedades)

export const TICKETS = [
  // ---------- Resueltos (último mes, para el tablero) ----------
  {
    h: 700, tipo: "PC / hardware", pri: "media", sol: "jorge.paredes",
    titulo: "La PC del depósito no enciende",
    desc: "Prendo la PC, hace un pitido largo y no arranca. Ya probé con otro enchufe y pasa lo mismo.",
    tec: "pablo.diaz", tomado: 35, resuelto: 240,
    notas: [{ de: "pablo.diaz", min: 235, texto: "Era la memoria RAM floja. La acomodé y ya arranca. Si vuelve a pasar, avisame." }],
  },
  {
    h: 680, tipo: "Accesos y contraseñas", pri: "alta", sol: "hernan.sosa", canal: "telefono", cargo: "lucia.fernandez",
    titulo: "No puede entrar al sistema de sueldos",
    desc: "Llamó al interno: después de cambiar la contraseña le aparece \"usuario bloqueado\".",
    tec: "lucia.fernandez", tomado: 2, resuelto: 25,
    notas: [{ de: "lucia.fernandez", min: 24, texto: "Te desbloqueé el usuario. Entrá con la contraseña nueva." }],
  },
  {
    h: 650, tipo: "Impresora", pri: "media", sol: "carla.benitez",
    titulo: "La impresora de Ventas imprime con rayas",
    desc: "Todas las hojas salen con rayas grises verticales. Ya limpié el vidrio y sigue igual.",
    tec: "tecnico-demo", tomado: 50, resuelto: 1440,
    notas: [
      { de: "tecnico-demo", min: 90, interna: true, texto: "Es el tóner. No hay de repuesto, se lo pedí a Compras: llega mañana." },
      { de: "tecnico-demo", min: 95, texto: "Hay que cambiar el tóner y ya lo pedimos. Mañana queda andando." },
      { de: "tecnico-demo", min: 1435, texto: "Tóner nuevo puesto. Imprimí una prueba y sale bien." },
    ],
  },
  {
    h: 600, tipo: "Red / internet", pri: "alta", priAntes: "media", sol: "diego.acosta",
    titulo: "Sin internet en Recepción",
    desc: "Desde las 9 no tenemos internet en las dos PCs de recepción. El teléfono anda bien.",
    tec: "pablo.diaz", asigno: true, tomado: 10, inicio: 15, resuelto: 70,
    notas: [{ de: "pablo.diaz", min: 65, interna: true, texto: "Se colgó el switch de recepción, lo reinicié. Ya tiene varios años: evaluar cambiarlo." }],
  },
  {
    h: 560, tipo: "Sistema / software", pri: "media", sol: "sofia.herrera",
    titulo: "Excel se cierra solo al abrir un archivo",
    desc: "Cuando abro la planilla de conciliación, Excel se cierra sin ningún mensaje. Los otros archivos abren bien.",
    tec: "lucia.fernandez", tomado: 120, resuelto: 300,
    notas: [
      { de: "lucia.fernandez", min: 130, texto: "¿Me pasás el nombre del archivo y en qué carpeta está?" },
      { de: "sofia.herrera", min: 150, texto: "Es \"Conciliación noviembre.xlsx\", en la carpeta compartida de Contaduría." },
      { de: "lucia.fernandez", min: 295, texto: "El archivo estaba dañado. Lo recuperé de la copia de ayer y ya lo podés abrir." },
    ],
  },
  {
    h: 520, tipo: "Accesos y contraseñas", pri: "baja", sol: "valeria.rios",
    titulo: "Necesito acceso a la carpeta de Compras 2026",
    desc: "Me piden que cargue las órdenes en la carpeta nueva pero no me deja entrar.",
    tec: "tecnico-demo", tomado: 200, resuelto: 260,
    notas: [{ de: "tecnico-demo", min: 255, texto: "Listo, ya tenés permiso para leer y modificar la carpeta." }],
  },
  {
    h: 480, tipo: "Otro", pri: "baja", sol: "hernan.sosa",
    titulo: "Pedido de un segundo monitor",
    desc: "Trabajo con dos planillas a la vez y me vendría muy bien un segundo monitor.",
    tec: "pablo.diaz", tomado: 600, resuelto: 2880,
    notas: [
      { de: "pablo.diaz", min: 605, texto: "Lo tenemos que pedir a Compras. Te aviso cuando llegue." },
      { de: "pablo.diaz", min: 2875, texto: "Ya está instalado y configurado." },
    ],
  },
  {
    h: 430, tipo: "PC / hardware", pri: "urgente", sol: "solicitante-demo",
    titulo: "La PC no prende y tengo que cerrar la facturación",
    desc: "La PC no enciende, ni siquiera se prende la luz. Hoy tengo que cerrar la facturación del mes.",
    tec: "tecnico-demo", tomado: 8, resuelto: 55,
    notas: [{ de: "tecnico-demo", min: 50, texto: "Era la fuente. Te dejé una PC de reemplazo con tus archivos hasta que llegue la nueva." }],
  },
  {
    h: 400, tipo: "Impresora", pri: "media", sol: "jorge.paredes", canal: "mensaje", cargo: "pablo.diaz",
    titulo: "La impresora de etiquetas no toma el papel",
    desc: "Escribió por mensaje: la impresora de etiquetas hace ruido y no toma el rollo.",
    tec: "pablo.diaz", tomado: 3, resuelto: 45,
    notas: [],
  },
  {
    h: 360, tipo: "Sistema / software", pri: "alta", sol: "carla.benitez",
    titulo: "El sistema de ventas no deja cargar pedidos",
    desc: "Al guardar un pedido aparece \"error de conexión\". Hay clientes esperando.",
    tec: "supervisor-demo", tomado: 15, resuelto: 95,
    notas: [
      { de: "supervisor-demo", min: 25, interna: true, texto: "Falla de conexión con la base del sistema de ventas. Lo escalé al proveedor." },
      { de: "supervisor-demo", min: 90, texto: "Era una falla del proveedor del sistema y ya está solucionada. Probá cargar el pedido de nuevo." },
    ],
  },
  {
    h: 330, tipo: "Red / internet", pri: "media", sol: "sofia.herrera",
    titulo: "El wifi de la sala de reuniones es muy lento",
    desc: "En las reuniones con videollamada se corta todo el tiempo.",
    tec: "lucia.fernandez", tomado: 240, resuelto: 1500,
    notas: [{ de: "lucia.fernandez", min: 1495, texto: "Agregamos un repetidor en la sala. Debería andar mucho mejor." }],
  },
  {
    h: 300, tipo: "Accesos y contraseñas", pri: "alta", sol: "solicitante-demo",
    titulo: "Me pide cambiar la contraseña y no me deja",
    desc: "Al entrar me pide una contraseña nueva, pero con cualquiera que pongo me dice que no cumple los requisitos.",
    tec: "lucia.fernandez", tomado: 25, resuelto: 40,
    notas: [{ de: "lucia.fernandez", min: 38, texto: "Tiene que tener al menos 10 caracteres y un número. Ya te reinicié los intentos, probá de nuevo." }],
  },
  {
    h: 260, tipo: "PC / hardware", pri: "media", sol: "diego.acosta",
    titulo: "El mouse no funciona",
    desc: "El mouse dejó de andar, ya lo desenchufé y lo volví a enchufar.",
    tec: "tecnico-demo", tomado: 30, resuelto: 50,
    notas: [{ de: "tecnico-demo", min: 48, texto: "Te cambié el mouse por uno nuevo." }],
  },
  {
    h: 230, tipo: "Otro", pri: "media", sol: "valeria.rios",
    titulo: "Configurar el mail en el celular nuevo",
    desc: "Me dieron un celular de la empresa y necesito tener el mail del trabajo.",
    tec: "pablo.diaz", tomado: 180, resuelto: 260,
    notas: [
      { de: "pablo.diaz", min: 190, texto: "¿Es Android o iPhone?" },
      { de: "valeria.rios", min: 200, texto: "Android." },
      { de: "pablo.diaz", min: 255, texto: "Listo, quedó configurado. Fijate que te lleguen los mails." },
    ],
  },
  {
    h: 200, tipo: "Impresora", pri: "alta", sol: "hernan.sosa", canal: "telefono", cargo: "tecnico-demo",
    titulo: "No imprime nadie en Recursos Humanos",
    desc: "Llamó al interno: ninguna PC del sector puede imprimir.",
    tec: "tecnico-demo", tomado: 2, resuelto: 35,
    notas: [{ de: "tecnico-demo", min: 30, interna: true, texto: "Cola de impresión trabada en el servidor. Reinicié el servicio." }],
  },
  {
    h: 170, tipo: "Sistema / software", pri: "baja", sol: "jorge.paredes",
    titulo: "Instalar un lector de PDF",
    desc: "Me mandan los remitos en PDF y no los puedo abrir.",
    tec: "lucia.fernandez", tomado: 300, resuelto: 330,
    notas: [],
  },
  {
    h: 140, tipo: "Red / internet", pri: "urgente", sol: "carla.benitez",
    titulo: "Se cortó la conexión con la sucursal",
    desc: "La sucursal no puede facturar: no ven el sistema desde las 10.",
    tec: "pablo.diaz", asigno: true, tomado: 5, inicio: 8, resuelto: 180,
    notas: [
      { de: "pablo.diaz", min: 20, interna: true, texto: "El proveedor confirma un corte de fibra en la zona." },
      { de: "pablo.diaz", min: 25, texto: "Es un corte del proveedor de internet en la zona. Estiman que vuelve a las 15 h." },
      { de: "pablo.diaz", min: 178, texto: "Volvió la conexión. La sucursal ya está facturando." },
    ],
  },
  {
    h: 110, tipo: "PC / hardware", pri: "media", sol: "sofia.herrera",
    titulo: "La PC está muy lenta",
    desc: "Tarda varios minutos en abrir cualquier programa.",
    tec: "tecnico-demo", tomado: 90, resuelto: 1440,
    notas: [{ de: "tecnico-demo", min: 100, texto: "La dejo actualizando esta noche. Mañana debería andar mejor." }],
  },
  {
    h: 80, tipo: "Accesos y contraseñas", pri: "media", sol: "solicitante-demo",
    titulo: "Alta de usuario para una empleada nueva",
    desc: "El lunes entra Julieta Paz en Administración. Necesita usuario de Windows, mail y acceso al sistema de facturación.",
    tec: "lucia.fernandez", tomado: 60, resuelto: 900,
    notas: [{ de: "lucia.fernandez", min: 895, texto: "Usuario, mail y facturación listos. Las contraseñas se las doy en persona el lunes." }],
  },
  {
    h: 50, tipo: "Impresora", pri: "baja", sol: "diego.acosta",
    titulo: "Pedido de tóner para la impresora de Recepción",
    desc: "Le queda poco tóner, avisa que lo cambiemos pronto.",
    tec: "pablo.diaz", tomado: 120, resuelto: 600,
    notas: [],
  },

  // ---------- En curso ----------
  {
    h: 30, tipo: "Sistema / software", pri: "alta", sol: "solicitante-demo",
    titulo: "Error al generar facturas en el sistema",
    desc: "Cuando quiero emitir una factura me sale \"Error 504\" y no la genera. Me pasa con todas las facturas.",
    tec: "tecnico-demo", tomado: 40, novedad: true,
    notas: [
      { de: "tecnico-demo", min: 45, texto: "Hola Marina, ¿me pasás el número de comprobante que intentabas emitir y el nombre del cliente?" },
      { de: "tecnico-demo", min: 50, interna: true, texto: "Puede ser el certificado de facturación electrónica, vence este mes. Revisar con el proveedor." },
    ],
  },
  {
    h: 26, tipo: "PC / hardware", pri: "media", sol: "carla.benitez",
    titulo: "Hay teclas del teclado que no andan",
    desc: "La A y la S no escriben. Probé limpiarlo y nada.",
    tec: "tecnico-demo", asigno: true, tomado: 60, // asignado, todavía sin empezar: sigue pendiente
    notas: [],
  },
  {
    h: 20, tipo: "Red / internet", pri: "alta", sol: "jorge.paredes", canal: "telefono", cargo: "lucia.fernandez",
    titulo: "Sin red en la PC del depósito",
    desc: "Llamó al interno: la PC del depósito no tiene red, las demás sí.",
    tec: "lucia.fernandez", tomado: 10,
    notas: [
      { de: "lucia.fernandez", min: 30, interna: true, texto: "Cable de red cortado (lo pisó el autoelevador). Pedí cable nuevo." },
      { de: "lucia.fernandez", min: 35, texto: "Hay que cambiar el cable de red. Mañana a primera hora queda resuelto." },
    ],
  },
  {
    h: 8, tipo: "Accesos y contraseñas", pri: "media", sol: "valeria.rios", canal: "mensaje", cargo: "tecnico-demo",
    titulo: "No le llegan los mails",
    desc: "Escribió por mensaje: desde ayer no recibe mails nuevos.",
    tec: "tecnico-demo", tomado: 5,
    notas: [{ de: "tecnico-demo", min: 15, interna: true, texto: "Tiene el buzón lleno. Hablar con ella para archivar los mails viejos." }],
  },
  {
    h: 6, tipo: "Sistema / software", pri: "media", sol: "hernan.sosa",
    titulo: "Actualizar el sistema de sueldos",
    desc: "El sistema avisa que hay una versión nueva y que la necesito para liquidar este mes.",
    tec: "pablo.diaz", tomado: 30,
    notas: [{ de: "pablo.diaz", min: 35, texto: "La actualización tarda un rato. ¿Te viene bien que la haga a las 17 h?" }],
  },

  // ---------- Pendientes (nadie los tomó todavía) ----------
  {
    h: 5, tipo: "Impresora", pri: "alta", sol: "sofia.herrera",
    titulo: "La impresora dice \"atasco de papel\" pero no hay papel trabado",
    desc: "Abrí todas las tapas y no hay nada trabado. Sigue mostrando el error y no imprime.",
  },
  {
    h: 3, tipo: "PC / hardware", pri: "urgente", sol: "diego.acosta",
    titulo: "La pantalla de la PC de Recepción parpadea y se apaga",
    desc: "Cada tanto la pantalla parpadea y se apaga unos segundos. Atiendo gente y no puedo trabajar así.",
  },
  {
    h: 2, tipo: "Otro", pri: "baja", sol: "carla.benitez",
    titulo: "Necesito un cargador para la notebook",
    desc: "El cargador de la notebook se rompió. Por ahora uso uno prestado.",
  },
  {
    h: 1.5, tipo: "Red / internet", pri: "media", sol: "hernan.sosa",
    titulo: "No puedo conectarme a la VPN desde casa",
    desc: "Mañana trabajo desde casa y probé conectarme a la VPN: dice \"tiempo de espera agotado\".",
  },
  {
    h: 0.5, tipo: "Sistema / software", pri: "baja", sol: "solicitante-demo",
    titulo: "Instalar el programa de firma digital",
    desc: "Necesito firmar los contratos de proveedores con firma digital y no tengo el programa.",
  },
];
