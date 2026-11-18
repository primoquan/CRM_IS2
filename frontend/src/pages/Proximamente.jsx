// Pantalla temporal para los módulos que todavía no están programados.
export default function Proximamente({ titulo, historia }) {
  return (
    <section>
      <h1>{titulo}</h1>
      <p className="nota">Este módulo se programa en {historia}.</p>
    </section>
  );
}
