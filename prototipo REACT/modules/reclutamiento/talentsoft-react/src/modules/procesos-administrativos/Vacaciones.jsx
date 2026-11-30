/* =========================================================
   Vacaciones — pestaña "Vacaciones" del módulo Asistencia.
   Muestra los días disponibles, permite solicitar vacaciones
   (con validaciones) y el estado de la última solicitud.
   Como todavía no hay backend, la aprobación se SIMULA: a los
   4 segundos la solicitud pasa a "Aprobado" y se descuentan
   los días.
   ========================================================= */
import { useState } from 'react';
import { CalendarDays, Info, Plane, Plus, Send } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import { Campo, FormularioSolicitud, RequestCard, SectionHead, StatCard, StatValue } from './ui';

/** Detalle de la solicitud de ejemplo con la que arranca el módulo (dato demo). */
const DETALLE_INICIAL = '8 días hábiles · 15 al 22 de diciembre';
const INICIAL = [
  { id: 1, icon: Plane, titulo: 'Vacaciones de fin de año', detalle: DETALLE_INICIAL, estado: 'review' },
];

/**
 * Panel de gestión de vacaciones.
 *
 * @param {Object} props
 * @param {() => void} props.onNovedad  Se llama al crear una solicitud, para
 *                                      sumar 1 al contador de novedades.
 */
export default function Vacaciones({ onNovedad }) {
  const { showToast } = useToast();
  const [lista, setLista] = useState(INICIAL); // historial de solicitudes
  const [abierto, setAbierto] = useState(false); // formulario visible o no
  const [diasDisponibles, setDiasDisponibles] = useState(9); // saldo de días hábiles (de 15)
  // Datos de la última solicitud, para la tarjeta "Estado de tu última solicitud".
  const [ultima, setUltima] = useState({
    titulo: 'Vacaciones de fin de año',
    detalle: DETALLE_INICIAL,
    aprobado: false,
  });

  /**
   * Envío del formulario. Valida y, si todo está bien, crea la solicitud.
   * Validaciones:
   *  1. La fecha de fin no puede ser anterior a la de inicio.
   *  2. Los días pedidos no pueden superar los días disponibles.
   * @param {React.FormEvent<HTMLFormElement>} e
   */
  const enviar = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const inicio = f.get('inicio');
    const fin = f.get('fin');
    const dias = Number(f.get('dias')) || 0;
    const motivo = f.get('motivo');

    // Validación 1: rango de fechas coherente (las fechas AAAA-MM-DD se comparan como texto).
    if (inicio && fin && fin < inicio) {
      showToast('La fecha de fin no puede ser anterior a la fecha de inicio.', 'error');
      return;
    }

    // Validación 2: saldo suficiente.
    if (dias > diasDisponibles) {
      showToast(
        `Solo tienes ${diasDisponibles} días hábiles disponibles y estás solicitando ${dias}.`,
        'error',
      );
      return;
    }

    const id = Date.now();
    const titulo = motivo || 'Solicitud de vacaciones';
    const detalle = `${dias} días hábiles · ${inicio} al ${fin}`;

    // La solicitud entra como "Por aprobar".
    setLista((l) => [{ id, icon: Plane, titulo, detalle, estado: 'review' }, ...l]);
    setUltima({ titulo, detalle, aprobado: false });
    setAbierto(false);
    onNovedad();
    showToast('Solicitud de vacaciones enviada. Quedó pendiente de aprobación.');

    /* Aprobación simulada (todavía no hay backend). */
    setTimeout(() => {
      setLista((l) => l.map((i) => (i.id === id ? { ...i, estado: 'accepted' } : i)));
      setDiasDisponibles((d) => Math.max(0, d - dias));
      setUltima({ titulo, detalle, aprobado: true });
    }, 4000);
  };

  return (
    <>
      <SectionHead titulo="Gestión de vacaciones" descripcion="Historial de solicitudes">
        <button type="button" className="btn-primary" onClick={() => setAbierto((a) => !a)}>
          <Plus size={16} aria-hidden="true" />
          Solicitar vacaciones
        </button>
      </SectionHead>

      {/* Formulario desplegable de nueva solicitud */}
      <FormularioSolicitud
        abierto={abierto}
        onSubmit={enviar}
        onCancelar={() => setAbierto(false)}
        enviarTexto="Enviar solicitud"
        EnviarIcon={Send}
      >
        <div className="grid gap-4 md:grid-cols-3">
          <Campo label="Fecha inicio">
            <input type="date" name="inicio" required className="field" />
          </Campo>
          <Campo label="Fecha fin">
            <input type="date" name="fin" required className="field" />
          </Campo>
          <Campo label="Días hábiles">
            <input type="number" name="dias" min="1" defaultValue={1} className="field" />
          </Campo>
        </div>
        <Campo label="Motivo (opcional)">
          <textarea
            name="motivo"
            placeholder="Ej: Vacaciones familiares de fin de año..."
            className="field min-h-[100px] resize-y"
          />
        </Campo>
      </FormularioSolicitud>

      {/* Tarjetas de resumen */}
      <div className="mb-5 grid gap-5 md:grid-cols-2">
        <StatCard icon={Plane} label="Días disponibles">
          <StatValue>
            {diasDisponibles} <small className="text-sm font-normal text-muted">/ 15 días</small>
          </StatValue>
        </StatCard>
        <StatCard icon={CalendarDays} label="Próximas vacaciones">
          <StatValue small>15 - 22 Dic 2026</StatValue>
        </StatCard>
      </div>

      {/* Historial de solicitudes */}
      <div className="flex flex-col gap-3">
        {lista.map((v) => (
          <RequestCard key={v.id} {...v} />
        ))}
      </div>

      {/* Estado de la última solicitud (verde cuando ya fue aprobada) */}
      <div className="mt-5">
        <StatCard icon={Info} label="Estado de tu última solicitud" caption={`${ultima.titulo} · ${ultima.detalle}`}>
          <StatValue small className={ultima.aprobado ? '!text-emerald-500' : ''}>
            {ultima.aprobado ? 'Aprobado' : 'Por aprobar'}
          </StatValue>
        </StatCard>
      </div>
    </>
  );
}
