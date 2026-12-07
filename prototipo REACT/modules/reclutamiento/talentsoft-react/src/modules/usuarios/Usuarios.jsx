/* =========================================================
   Usuarios — pantalla de entrada de la sección "Usuario".

   · Arriba se muestra el perfil de siempre (pages/Usuario.jsx, sin tocar).
   · Debajo, los accesos a los tres módulos que viven en esta carpeta:
       /usuario/capacitacion   →  ./capacitacion/Capacitacion.jsx
       /usuario/salud          →  ./salud/Salud.jsx
       /usuario/incentivos     →  ./incentivos/Incentivos.jsx

   Todos los roles tienen el permiso profile:view, así que los tres
   módulos quedan protegidos con ese mismo permiso (ver App.jsx).
   ========================================================= */
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Gift, HeartPulse } from 'lucide-react';
import Usuario from '../../pages/Usuario';

const ACCESOS = [
  {
    to: '/usuario/capacitacion',
    icon: BookOpen,
    titulo: 'Capacitación',
    descripcion: 'Accede a videos, documentos, sesiones en vivo y evaluaciones disponibles.',
  },
  {
    to: '/usuario/salud',
    icon: HeartPulse,
    titulo: 'Salud Ocupacional',
    descripcion: 'Consulta materiales, pausas activas y recomendaciones dirigidas al personal.',
  },
  {
    to: '/usuario/incentivos',
    icon: Gift,
    titulo: 'Incentivos',
    descripcion: 'Revisa los reconocimientos asignados y confirma su recepción con tu firma.',
  },
];

export default function Usuarios() {
  return (
    <>
      <Usuario />

      <section className="mt-8" aria-labelledby="recursos-usuario">
        <h2 id="recursos-usuario" className="text-xl font-bold text-ink">
          Mis recursos
        </h2>
        <p className="mb-4 mt-1 text-sm text-muted">
          Gestiona tu capacitación, salud ocupacional e incentivos.
        </p>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {ACCESOS.map(({ to, icon: Icon, titulo, descripcion }) => (
            <Link
              key={to}
              to={to}
              className="card group flex flex-col gap-3 p-5 transition hover:-translate-y-0.5 hover:border-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand">
                <Icon size={22} aria-hidden="true" />
              </span>
              <h3 className="text-lg font-semibold text-ink">{titulo}</h3>
              <p className="flex-1 text-sm text-muted">{descripcion}</p>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-brand">
                Abrir {titulo.toLowerCase()}
                <ArrowRight size={16} className="transition group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
