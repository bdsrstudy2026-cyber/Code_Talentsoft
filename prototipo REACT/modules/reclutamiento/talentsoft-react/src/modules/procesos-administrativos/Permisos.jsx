/* =========================================================
   Permisos — pestaña "Permisos" del módulo Asistencia.
   Permite al empleado ver su historial de permisos y crear
   nuevas solicitudes (cita médica, calamidad, diligencia…).
   Las solicitudes nuevas quedan en estado "pendiente".
   Por ahora los datos viven solo en memoria (sin backend).
   ========================================================= */
import { useState } from 'react';
import { Briefcase, CalendarCheck, Plus, Send, Stethoscope } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import { Campo, FormularioSolicitud, RequestCard, SectionHead } from './ui';

/** Permisos de ejemplo con los que arranca la lista (datos demo). */
const INICIAL = [
  { id: 1, icon: Stethoscope, titulo: 'Cita médica', detalle: 'Medio día · Control médico general', estado: 'accepted' },
  { id: 2, icon: Briefcase, titulo: 'Diligencia legal', detalle: 'Día completo · Trámite notarial', estado: 'pending' },
];

/**
 * Panel de solicitud de permisos.
 *
 * @param {Object} props
 * @param {() => void} props.onNovedad  Se llama al crear una solicitud, para
 *                                      sumar 1 al contador de novedades.
 */
export default function Permisos({ onNovedad }) {
  const { showToast } = useToast();
  const [lista, setLista] = useState(INICIAL); // historial de permisos
  const [abierto, setAbierto] = useState(false); // formulario visible o no

  /**
   * Envío del formulario: lee los campos, agrega la solicitud al inicio de
   * la lista como "pendiente", cierra el formulario y avisa al usuario.
   * @param {React.FormEvent<HTMLFormElement>} e
   */
  const enviar = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const motivo = f.get('motivo');

    setLista((l) => [
      {
        id: Date.now(), // id único simple basado en la hora
        icon: CalendarCheck,
        titulo: f.get('tipo'),
        detalle: `${f.get('duracion')}${motivo ? ` · ${motivo}` : ''}`,
        estado: 'pending',
      },
      ...l,
    ]);
    setAbierto(false);
    onNovedad();
    showToast('Solicitud de permiso enviada. Quedó pendiente de aprobación.');
  };

  return (
    <>
      <SectionHead titulo="Solicitud de permisos" descripcion="Historial y nuevas solicitudes">
        <button type="button" className="btn-primary" onClick={() => setAbierto((a) => !a)}>
          <Plus size={16} aria-hidden="true" />
          Nueva solicitud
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
          <Campo label="Tipo de permiso">
            <select name="tipo" className="field">
              <option>Cita médica</option>
              <option>Calamidad doméstica</option>
              <option>Permiso personal</option>
              <option>Diligencia legal</option>
            </select>
          </Campo>
          <Campo label="Fecha">
            <input type="date" name="fecha" required className="field" />
          </Campo>
          <Campo label="Duración">
            <select name="duracion" className="field">
              <option>Medio día</option>
              <option>Día completo</option>
              <option>Por horas</option>
            </select>
          </Campo>
        </div>
        <Campo label="Motivo">
          <textarea name="motivo" placeholder="Describe el motivo..." className="field min-h-[100px] resize-y" />
        </Campo>
      </FormularioSolicitud>

      {/* Historial de permisos */}
      <div className="flex flex-col gap-3">
        {lista.map((p) => (
          <RequestCard key={p.id} {...p} />
        ))}
      </div>
    </>
  );
}
