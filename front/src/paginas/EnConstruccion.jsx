// Lugar provisorio para las pantallas que todavía no están hechas
export default function EnConstruccion({ titulo, paso }) {
  return (
    <section className="pagina">
      <h1 className="pagina-titulo">{titulo}</h1>
      <div className="vacio">Esta pantalla se arma en el paso {paso}.</div>
    </section>
  );
}
