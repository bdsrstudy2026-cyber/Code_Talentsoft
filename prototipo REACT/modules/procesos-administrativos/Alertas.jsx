/* =========================================================
   Alertas — pestaña "Alertas" del módulo Asistencia.
   Lista los contratos próximos a vencer. Al hacer clic en una
   alerta se abre un modal para escribirle un mensaje al jefe.
   Visibilidad según el rol:
     - Admin y Jefe de planta: ven las alertas de todo el equipo.
     - Los demás roles: solo ven la alerta de su propio contrato.
   ========================================================= */
import { useState } from 'react';
import { AlertTriangle, ChevronRight, Clock, Send, ShieldCheck } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import { ROLES } from '../../config/roles';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { Campo, RequestCard, SectionHead, StatusBadge } from './ui';

/**
 * Alertas de ejemplo (datos demo).
 * `dias` = días que faltan para el vencimiento; `estilo` = color del ícono
 * (rojo = urgente, ámbar = próximo).
 */
const ALERTAS = [
  {
    id: 1,
    nombre: 'Laura Martínez',
    detalle: 'Contrato a término fijo. Vence 25 de agosto de 2026.',
    dias: 6,
    icon: AlertTriangle,
    estilo: 'bg-red-500/15 text-red-500',
  },
  {
    id: 2,
    nombre: 'Camila Torres',
    detalle: 'Contrato a término fijo. Vence 10 de septiembre de 2026.',
    dias: 22,
    icon: Clock,
    estilo: 'bg-amber-500/15 text-amber-500',
  },
];

/* Estos roles ven las alertas de todo el equipo; el resto, solo la suya. */
const ROLES_VEN_EQUIPO = [ROLES.ADMIN, ROLES.PLANT_MANAGER];

/** Panel de alertas de contrato. No recibe props. */
export default function Alertas() {
  const { user, hasRole } = useAuth();
  const { showToast } = useToast();
  const [seleccionada, setSeleccionada] = useState(null); // alerta abierta en el modal (null = cerrado)
  const [mensaje, setMensaje] = useState(''); // texto del mensaje al jefe

  // Filtro por rol: equipo completo o solo la alerta cuyo nombre coincide con el usuario.
  const visibles = hasRole(...ROLES_VEN_EQUIPO) ? ALERTAS : ALERTAS.filter((a) => a.nombre === user.name);

  /**
   * Abre el modal para una alerta y limpia el mensaje anterior.
   * @param {typeof ALERTAS[number]} alerta
   */
  const abrir = (alerta) => {
    setMensaje('');
    setSeleccionada(alerta);
  };

  /** Simula el envío del mensaje: cierra el modal y muestra un aviso. */
  const enviar = () => {
    setSeleccionada(null);
    showToast('Mensaje enviado a tu jefe. Te contactará pronto para revisar el contrato.');
  };

  return (
    <>
      <SectionHead titulo="Alertas de contrato" descripcion="Contratos próximos a vencer">
        {/* Etiqueta roja; solo aparece si hay alertas visibles */}
        {visibles.length > 0 && (
          <StatusBadge estado="rejected" icon={AlertTriangle}>
            1 urgente
          </StatusBadge>
        )}
      </SectionHead>

      <div className="flex flex-col gap-3">
        {visibles.length === 0 ? (
          // Sin alertas: mensaje tranquilizador
          <RequestCard
            icon={ShieldCheck}
            titulo="Sin alertas pendientes"
            detalle="Tu contrato no tiene vencimientos próximos por ahora."
          />
        ) : (
          // Cada alerta es un botón que abre el modal
          visibles.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => abrir(a)}
              className="card flex w-full items-center gap-4 p-4 text-left transition hover:-translate-y-0.5 hover:border-brand"
            >
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${a.estilo}`}>
                <a.icon size={22} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-ink">{a.nombre}</span>
                <span className="mt-1 block text-xs text-muted">{a.detalle}</span>
              </span>
              <span className="text-center">
                <span className="block text-2xl font-bold text-ink">{a.dias}</span>
                <span className="block text-xs text-muted">días</span>
              </span>
              <ChevronRight size={22} className="text-muted" aria-hidden="true" />
            </button>
          ))
        )}
      </div>

      {/* Modal para enviarle un mensaje al jefe sobre el contrato */}
      <Modal open={!!seleccionada} title="Contrato próximo a vencer" onClose={() => setSeleccionada(null)}>
        {seleccionada && (
          <p className="mb-4 text-sm text-muted">
            {seleccionada.nombre} — {seleccionada.detalle} Quedan {seleccionada.dias} días.
          </p>
        )}
        <Campo label="Mensaje para tu jefe">
          <textarea
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            placeholder="Escribe tu mensaje o propuesta para revisar el contrato..."
            className="field min-h-[100px] resize-y"
          />
        </Campo>
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" className="btn-secondary" onClick={() => setSeleccionada(null)}>
            Cancelar
          </button>
          <button type="button" className="btn-primary" onClick={enviar}>
            <Send size={16} aria-hidden="true" />
            Enviar mensaje
          </button>
        </div>
      </Modal>
    </>
  );
}
