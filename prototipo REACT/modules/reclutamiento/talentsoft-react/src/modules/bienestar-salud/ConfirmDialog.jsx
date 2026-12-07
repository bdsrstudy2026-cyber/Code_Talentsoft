/* =========================================================
   ConfirmDialog — cuadro de confirmación compartido por Calendario,
   Capacitación, Salud e Incentivos.

   Uso (reemplaza a window.confirm):

     const [confirmar, dialogo] = useConfirmar();

     const eliminar = async (id) => {
       if (!(await confirmar('¿Eliminar este material?'))) return; // Cancelar → no hace nada
       ...borrar...
     };

     return (<>  ...tu JSX...  {dialogo}  </>);

   · Aceptar → confirmar() devuelve true. Cancelar / Esc / clic fuera → false.
   · Enter acepta. El foco inicial queda en "Aceptar" (igual que el confirm nativo).
   ========================================================= */
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './ConfirmDialog.css';

function ConfirmDialog({ mensaje, onAceptar, onCancelar }) {
  const aceptarRef = useRef(null);

  useEffect(() => {
    aceptarRef.current?.focus();

    // En fase de captura para que Esc cierre SOLO este cuadro y no el modal que está detrás.
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCancelar();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onCancelar]);

  return createPortal(
    <div className="bs-confirm-overlay" onClick={(e) => e.target === e.currentTarget && onCancelar()}>
      <div className="bs-confirm-box" role="alertdialog" aria-modal="true" aria-describedby="bs-confirm-text">
        <p className="bs-confirm-text" id="bs-confirm-text">
          {mensaje}
        </p>
        <div className="bs-confirm-actions">
          <button type="button" className="bs-confirm-cancel" onClick={onCancelar}>
            Cancelar
          </button>
          <button type="button" className="bs-confirm-accept" ref={aceptarRef} onClick={onAceptar}>
            Aceptar
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** @returns {[(mensaje:string)=>Promise<boolean>, JSX.Element|null]} */
export function useConfirmar() {
  const [pendiente, setPendiente] = useState(null); // { mensaje, resolver }

  const confirmar = useCallback(
    (mensaje) => new Promise((resolver) => setPendiente({ mensaje, resolver })),
    [],
  );

  const cerrar = useCallback(
    (respuesta) => {
      pendiente?.resolver(respuesta);
      setPendiente(null);
    },
    [pendiente],
  );

  const dialogo = pendiente ? (
    <ConfirmDialog mensaje={pendiente.mensaje} onAceptar={() => cerrar(true)} onCancelar={() => cerrar(false)} />
  ) : null;

  return [confirmar, dialogo];
}
