// Pantalla temporal para los módulos que todavía no están programados.
import { Construction } from 'lucide-react';

export default function Proximamente({ titulo, descripcion, historia }) {
  return (
    <section className="pagina">
      <h1>{titulo}</h1>
      <p className="nota">{descripcion}</p>
      <div className="vacio">
        <Construction aria-hidden="true" size={28} />
        <p>
          Esta pantalla todavía no está lista. Se programa en <span className="sin-salto">{historia}</span>.
        </p>
      </div>
    </section>
  );
}
