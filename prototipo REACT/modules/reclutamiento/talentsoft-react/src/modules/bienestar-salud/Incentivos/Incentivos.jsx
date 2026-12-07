/* =========================================================
   Incentivos — CONTENEDOR (estado + permisos)

   Decide qué vista se muestra según el rol del usuario con sesión:

     · Administrador  → IncentivosAdmin     (crear / editar / eliminar)
     · Demás roles    → IncentivosConsulta  (solo ven los suyos)

   Datos en localStorage ("talentsoft_incentivos"). Cuando exista backend,
   reemplaza `guardar` y `cargarIncentivos`.
   ========================================================= */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { usePermisoEscritura } from '../permisos';
import { useConfirmar } from '../ConfirmDialog';
import IncentivosAdmin from './IncentivosAdmin';
import IncentivosConsulta from './IncentivosConsulta';
import { STORAGE_KEY, cargarIncentivos, hoyISO, leerTrabajadores } from './incentivosUtils';
import './Incentivos.css';

export default function Incentivos() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [confirmar, dialogoConfirmar] = useConfirmar(); // cuadro de confirmación al eliminar

  // [ROL: Solo Admin] true únicamente para el Administrador
  const puedeGestionar = usePermisoEscritura('incentivos');
  const usuarioActual = user?.name ?? '';

  const [incentivos, setIncentivos] = useState(cargarIncentivos);
  const [trabajadores] = useState(leerTrabajadores);
  // El administrador entra a su vista de gestión; el resto, a la de consulta.
  const [vista, setVista] = useState(puedeGestionar ? 'admin' : 'consulta');

  /** Guarda en localStorage; si el navegador no tiene espacio, avisa y NO cambia la lista. */
  const guardar = (siguiente) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(siguiente));
    } catch (error) {
      console.error(error);
      showToast('No se pudo guardar: el almacenamiento del navegador está lleno.', 'error');
      return false;
    }
    setIncentivos(siguiente);
    return true;
  };

  /* ---------- [ROL: Solo Admin] Escritura (cada handler revalida el rol) ---------- */
  const crearIncentivo = (nuevo) => puedeGestionar && guardar([nuevo, ...incentivos]);

  const actualizarIncentivo = (editado) =>
    puedeGestionar && guardar(incentivos.map((i) => (i.id === editado.id ? editado : i)));

  // Devuelve true solo si de verdad se eliminó (el usuario pulsó Aceptar y se guardó)
  const eliminarIncentivo = async (id) => {
    if (!puedeGestionar) return false;
    const objetivo = incentivos.find((i) => i.id === id);
    if (!objetivo || !(await confirmar(`¿Eliminar el incentivo "${objetivo.titulo}"?`))) return false;
    return guardar(incentivos.filter((i) => i.id !== id));
  };

  /* ---------- Confirmación del destinatario (no es CRUD del incentivo) ---------- */
  const confirmarIncentivo = (id, { respuesta, cargo, firma }) => {
    const objetivo = incentivos.find((i) => i.id === id);
    // Solo el trabajador al que se le asignó puede confirmar su propio incentivo.
    if (!objetivo || objetivo.trabajador !== usuarioActual) return false;
    return guardar(
      incentivos.map((i) =>
        i.id === id ? { ...i, respuesta, cargo, firma, estado: 'confirmado', fechaConfirmacion: hoyISO() } : i,
      ),
    );
  };

  const propios = incentivos.filter((i) => i.trabajador === usuarioActual);

  return (
    <div className="incentivos-page">
      <div className="inc-page">
        <div className="page-header">
          <div>
            <span className="page-kicker">USUARIO</span>
            <h1>Incentivos</h1>
            <p>Gestiona los reconocimientos asignados y deja constancia de su confirmación.</p>
          </div>

          {/* [ROL: Solo Admin] Acceso a la vista administrativa */}
          {puedeGestionar && vista !== 'admin' && (
            <button type="button" className="admin-toggle" onClick={() => setVista('admin')}>
              <ShieldCheck aria-hidden="true" />
              Vista administrador
            </button>
          )}
        </div>

        <button className="back-btn" type="button" onClick={() => navigate('/usuario')}>
          <ArrowLeft aria-hidden="true" />
          Volver a Usuario
        </button>

        {vista === 'admin' && puedeGestionar ? (
          // [ROL: Solo Admin] Vista administrativa
          <IncentivosAdmin
            incentivos={incentivos}
            trabajadores={trabajadores}
            onCrear={crearIncentivo}
            onActualizar={actualizarIncentivo}
            onEliminar={eliminarIncentivo}
            onIrAConsulta={() => setVista('consulta')}
          />
        ) : (
          // Vista de consulta: cada usuario ve únicamente sus incentivos
          <IncentivosConsulta incentivos={propios} onConfirmar={confirmarIncentivo} />
        )}
      </div>

      {dialogoConfirmar}
    </div>
  );
}
