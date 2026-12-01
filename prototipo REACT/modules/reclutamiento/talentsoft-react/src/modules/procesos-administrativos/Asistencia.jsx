/* =========================================================
   Asistencia — entradas/salidas, permisos, vacaciones,
   horas extra y alertas de contrato.
   Ruta: /asistencia (permiso ATTENDANCE_VIEW, ver App.jsx)

   Es la pantalla contenedora del módulo: muestra las pestañas
   y, según la pestaña activa, deja visible uno de los 5 paneles:
     Marcación · Permisos · Vacaciones · Horas extra · Alertas
   ========================================================= */
import { useState } from 'react';
import { AlertTriangle, CalendarCheck, Clock, Hourglass, Plane } from 'lucide-react';
import PageHeader from '../../components/layout/PageHeader';
import Marcacion from './Marcacion';
import Permisos from './Permisos';
import Vacaciones from './Vacaciones';
import HorasExtra from './HorasExtra';
import Alertas from './Alertas';

/** Definición de las pestañas: id interno, texto visible e ícono. */
const TABS = [
  { id: 'marcacion', label: 'Marcación', icon: Clock },
  { id: 'permisos', label: 'Permisos', icon: CalendarCheck },
  { id: 'vacaciones', label: 'Vacaciones', icon: Plane },
  { id: 'horas-extra', label: 'Horas extra', icon: Hourglass },
  { id: 'alertas', label: 'Alertas', icon: AlertTriangle },
];

/**
 * Pantalla principal de Asistencia.
 *
 * Estado:
 *  - `tab`: id de la pestaña activa.
 *  - `novedades`: contador de solicitudes creadas en esta sesión
 *    (permisos, vacaciones, horas extra). Se muestra en la tarjeta
 *    "Novedades este mes" de Marcación.
 *
 * Los paneles hijos avisan con `onNovedad` cada vez que crean una solicitud.
 */
export default function Asistencia() {
  const [tab, setTab] = useState('marcacion');
  const [novedades, setNovedades] = useState(0);
  const sumarNovedad = () => setNovedades((n) => n + 1);

  /* Todos los paneles quedan montados (solo se ocultan) para no perder
     las solicitudes creadas al cambiar de pestaña. */
  const panel = (id) => (tab === id ? '' : 'hidden');

  return (
    <>
      <PageHeader
        title="Asistencia"
        description="Entradas/salidas, permisos, vacaciones, horas extra y alertas de contrato."
      />

      {/* Barra de pestañas (accesible con roles ARIA tablist/tab) */}
      <div role="tablist" className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
              tab === id
                ? 'bg-brand text-white'
                : 'border border-line bg-panel text-ink hover:border-brand hover:text-brand'
            }`}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {/* Paneles: solo el de la pestaña activa es visible */}
      <section role="tabpanel" className={panel('marcacion')}>
        <Marcacion novedades={novedades} />
      </section>
      <section role="tabpanel" className={panel('permisos')}>
        <Permisos onNovedad={sumarNovedad} />
      </section>
      <section role="tabpanel" className={panel('vacaciones')}>
        <Vacaciones onNovedad={sumarNovedad} />
      </section>
      <section role="tabpanel" className={panel('horas-extra')}>
        <HorasExtra onNovedad={sumarNovedad} />
      </section>
      <section role="tabpanel" className={panel('alertas')}>
        <Alertas />
      </section>
    </>
  );
}
