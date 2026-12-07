/* =========================================================
   Salud Ocupacional — CONTENEDOR (estado + permisos)

   Decide qué vista se muestra según el rol del usuario con sesión:

     · Administrador  → SaludAdmin     (crear / editar / eliminar)
     · Demás roles    → SaludConsulta  (solo lectura)
     · Detalle de un material → SaludDetalle (solo lectura, para todos)

   Datos en localStorage ("talentsoft_salud_ocupacional"). El PDF se guarda
   en base64 (límite ≈ 5 MB del navegador).
   ========================================================= */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, HeartPulse, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { usePermisoEscritura } from '../permisos';
import { useConfirmar } from '../ConfirmDialog';
import SaludAdmin from './SaludAdmin';
import SaludConsulta from './SaludConsulta';
import SaludDetalle from './SaludDetalle';
import { DESTINATARIO_POR_ROL, STORAGE_KEY, cargarMateriales } from './saludUtils';
import './Salud.css';

export default function Salud() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [confirmar, dialogoConfirmar] = useConfirmar(); // cuadro de confirmación al eliminar

  // [ROL: Solo Admin] true únicamente para el Administrador
  const puedeGestionar = usePermisoEscritura('salud');
  const rolUsuario = DESTINATARIO_POR_ROL[user?.role] || 'empleados';

  const [materiales, setMateriales] = useState(cargarMateriales);
  // El administrador entra a su vista de gestión; el resto, a la de consulta.
  const [vista, setVista] = useState(puedeGestionar ? 'admin' : 'consulta');
  const [detalle, setDetalle] = useState(null); // { id, desdeAdmin }

  const subirArriba = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  /** Guarda en localStorage; si el navegador no tiene espacio, avisa y NO cambia la lista. */
  const guardar = (siguiente) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(siguiente));
    } catch (error) {
      console.error(error);
      showToast('No se pudo guardar: el PDF es muy pesado para el almacenamiento del navegador.', 'error');
      return false;
    }
    setMateriales(siguiente);
    return true;
  };

  /* ---------- [ROL: Solo Admin] Escritura (cada handler revalida el rol) ---------- */
  const crearMaterial = (nuevo) => puedeGestionar && guardar([nuevo, ...materiales]);

  const actualizarMaterial = (editado) =>
    puedeGestionar && guardar(materiales.map((m) => (m.id === editado.id ? editado : m)));

  // Devuelve true solo si de verdad se eliminó (el usuario pulsó Aceptar y se guardó)
  const eliminarMaterial = async (id) => {
    if (!puedeGestionar) return false;
    if (!(await confirmar('¿Eliminar este material?'))) return false;
    return guardar(materiales.filter((m) => m.id !== id));
  };

  /* ---------- Navegación ---------- */
  const mostrarVista = (tipo) => {
    setVista(tipo);
    setDetalle(null);
    subirArriba();
  };

  const abrirDetalle = (id, desdeAdmin = false) => {
    setDetalle({ id, desdeAdmin });
    subirArriba();
  };

  const volverDelDetalle = () => mostrarVista(detalle?.desdeAdmin ? 'admin' : 'consulta');

  /* ---------- Qué ve cada quien ---------- */
  const visibles = materiales.filter(
    (m) => m.destinatarios.includes('todos') || m.destinatarios.includes(rolUsuario),
  );
  const materialDetalle = detalle ? materiales.find((m) => m.id === detalle.id) : null;

  let contenido;
  if (materialDetalle) {
    contenido = <SaludDetalle material={materialDetalle} onVolver={volverDelDetalle} />;
  } else if (vista === 'admin' && puedeGestionar) {
    // [ROL: Solo Admin] Vista administrativa
    contenido = (
      <SaludAdmin
        materiales={materiales}
        onCrear={crearMaterial}
        onActualizar={actualizarMaterial}
        onEliminar={eliminarMaterial}
        onVer={(id) => abrirDetalle(id, true)}
        onIrAConsulta={() => mostrarVista('consulta')}
      />
    );
  } else {
    // Vista de consulta (solo lectura) para todos los demás roles
    contenido = <SaludConsulta materiales={visibles} onVer={(id) => abrirDetalle(id)} />;
  }

  return (
    <div className="salud-page-root">
      <div className="salud-page">
        <div className="salud-container">
          <div className="page-header">
            <div>
              <span className="page-kicker">USUARIO</span>
              <h1>
                <HeartPulse aria-hidden="true" /> Salud Ocupacional
              </h1>
              <p>Materiales, pausas activas y recomendaciones dirigidas al personal.</p>
            </div>

            {/* [ROL: Solo Admin] Acceso a la vista administrativa */}
            {puedeGestionar && vista !== 'admin' && (
              <button type="button" className="admin-toggle" onClick={() => mostrarVista('admin')}>
                <ShieldCheck aria-hidden="true" />
                Vista administrador
              </button>
            )}
          </div>

          <button className="back-btn" type="button" onClick={() => navigate('/usuario')}>
            <ArrowLeft aria-hidden="true" />
            Volver a Usuario
          </button>

          {contenido}
        </div>
      </div>

      {dialogoConfirmar}
    </div>
  );
}
