/* =========================================================
   HorasExtra — pestaña "Horas extra" del módulo Asistencia.
   Muestra el resumen del mes, permite registrar horas extra
   y lista el historial. Los registros nuevos quedan en estado
   "pendiente" de aprobación (datos solo en memoria, sin backend).
   ========================================================= */
import { useState } from 'react';
import { CheckCheck, Hourglass, Plus, Send } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import { Campo, FormularioSolicitud, RequestCard, SectionHead, StatCard, StatValue } from './ui';

/** Registro de ejemplo con el que arranca la lista (dato demo). */
const INICIAL = [
  { id: 1, icon: Hourglass, titulo: 'Cierre de pedido', detalle: '3.5 horas extra', estado: 'accepted' },
];

/**
 * Panel de horas extra.
 *
 * @param {Object} props
 * @param {() => void} props.onNovedad  Se llama al registrar horas, para
 *                                      sumar 1 al contador de novedades.
 */
export default function HorasExtra({ onNovedad }) {
  const { showToast } = useToast();
  const [lista, setLista] = useState(INICIAL); // historial de horas extra
  const [abierto, setAbierto] = useState(false); // formulario visible o no
  const [pendientes, setPendientes] = useState(1); // registros por aprobar

  /**
   * Envío del formulario: agrega el registro al inicio de la lista como
   * "pendiente", suma uno al contador de pendientes y avisa al usuario.
   * @param {React.FormEvent<HTMLFormElement>} e
   */
  const enviar = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const fecha = f.get('fecha');

    setLista((l) => [
      {
        id: Date.now(), // id único simple basado en la hora
        icon: Hourglass,
        titulo: f.get('motivo') || 'Horas extra', // si no hay motivo, usa un título genérico
        detalle: `${f.get('cantidad')} horas extra${fecha ? ` · ${fecha}` : ''}`,
        estado: 'pending',
      },
      ...l,
    ]);
    setPendientes((n) => n + 1);
    setAbierto(false);
    onNovedad();
    showToast('Horas extra registradas. Quedaron pendientes de aprobación.');
  };

  return (
    <>
      {/* Tarjetas de resumen (el acumulado del mes y el máximo son datos demo fijos) */}
      <div className="mb-5 grid gap-5 md:grid-cols-2">
        <StatCard icon={Hourglass} label="Horas extra este mes">
          <StatValue>
            12.5h <small className="text-sm font-normal text-muted">/ 20h máx.</small>
          </StatValue>
        </StatCard>
        <StatCard icon={CheckCheck} label="Pendientes">
          <StatValue>
            {pendientes} <small className="text-sm font-normal text-muted">registro</small>
          </StatValue>
        </StatCard>
      </div>

      <SectionHead titulo="Horas extras" descripcion="Registro de tiempo adicional">
        <button type="button" className="btn-primary" onClick={() => setAbierto((a) => !a)}>
          <Plus size={16} aria-hidden="true" />
          Registrar horas
        </button>
      </SectionHead>

      {/* Formulario desplegable (mínimo 0.5 h, de media en media hora) */}
      <FormularioSolicitud
        abierto={abierto}
        onSubmit={enviar}
        onCancelar={() => setAbierto(false)}
        enviarTexto="Registrar"
        EnviarIcon={Send}
      >
        <div className="grid gap-4 md:grid-cols-3">
          <Campo label="Fecha">
            <input type="date" name="fecha" required className="field" />
          </Campo>
          <Campo label="Horas">
            <input type="number" name="cantidad" min="0.5" step="0.5" defaultValue={1} required className="field" />
          </Campo>
          <Campo label="Motivo">
            <input type="text" name="motivo" placeholder="Ej: Cierre de pedido" className="field" />
          </Campo>
        </div>
      </FormularioSolicitud>

      {/* Historial de horas extra */}
      <div className="flex flex-col gap-3">
        {lista.map((h) => (
          <RequestCard key={h.id} {...h} />
        ))}
      </div>
    </>
  );
}
