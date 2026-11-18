// Ventana modal con el elemento <dialog> del navegador: mantiene el foco adentro,
// se cierra con Escape y devuelve el foco al botón que la abrió.
import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function Dialogo({ abierto, titulo, alCerrar, children }) {
  const referencia = useRef(null);

  useEffect(() => {
    const dialogo = referencia.current;
    if (abierto && !dialogo.open) dialogo.showModal();
    if (!abierto && dialogo.open) dialogo.close();
  }, [abierto]);

  return (
    <dialog
      ref={referencia}
      className="dialogo"
      aria-labelledby="titulo-dialogo"
      onCancel={(evento) => {
        evento.preventDefault();
        alCerrar();
      }}
    >
      <div className="dialogo-encabezado">
        <h2 id="titulo-dialogo">{titulo}</h2>
        <button type="button" className="boton-icono" onClick={alCerrar}>
          <X aria-hidden="true" size={20} />
          <span className="solo-lector">Cerrar</span>
        </button>
      </div>
      {abierto && children}
    </dialog>
  );
}
