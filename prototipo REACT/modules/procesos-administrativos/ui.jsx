/**
 * @file ui.jsx
 * @description Piezas visuales pequeñas y reutilizables del módulo Asistencia.
 *
 * Usan los tokens y clases del proyecto (card, btn-*, field, bg-panel-alt,
 * text-muted…), por lo que se adaptan solas al modo claro/oscuro.
 * Las usan Marcacion, Permisos, Vacaciones, HorasExtra y Alertas.
 */

/**
 * Catálogo de estados para `StatusBadge`: clase de color y texto por defecto.
 * - accepted / done → verde  (Aprobado / Registrado)
 * - pending / review → ámbar (Pendiente / Por aprobar)
 * - rejected → rojo (Rechazado)
 */
const BADGES = {
  accepted: { cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400', texto: 'Aprobado' },
  done: { cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400', texto: 'Registrado' },
  pending: { cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400', texto: 'Pendiente' },
  review: { cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400', texto: 'Por aprobar' },
  rejected: { cls: 'bg-red-500/15 text-red-600 dark:text-red-400', texto: 'Rechazado' },
};

/**
 * Etiqueta de color con el estado de una solicitud o registro.
 * Si pasas `estado` usa el texto por defecto; si pasas `children` lo reemplaza.
 *
 * @param {Object} props
 * @param {'accepted'|'done'|'pending'|'review'|'rejected'} props.estado  Estado a mostrar.
 * @param {React.ComponentType} [props.icon]  Ícono opcional (de lucide-react).
 * @param {React.ReactNode} [props.children]  Texto personalizado (reemplaza el de por defecto).
 */
export function StatusBadge({ estado, icon: Icon, children }) {
  const b = BADGES[estado];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${b.cls}`}
    >
      {Icon && <Icon size={13} aria-hidden="true" />}
      {children ?? b.texto}
    </span>
  );
}

/**
 * Tarjeta de estadística: ícono + título arriba, el valor (children) en el
 * centro y una nota opcional abajo.
 *
 * @param {Object} props
 * @param {React.ComponentType} props.icon  Ícono del encabezado.
 * @param {string} props.label              Título de la tarjeta.
 * @param {React.ReactNode} props.children  Contenido principal (normalmente un `StatValue`).
 * @param {string} [props.caption]          Texto pequeño inferior.
 */
export function StatCard({ icon: Icon, label, children, caption }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 text-sm text-muted">
        <Icon size={16} aria-hidden="true" />
        {label}
      </div>
      {children}
      {caption && <p className="mt-2.5 text-xs text-muted">{caption}</p>}
    </div>
  );
}

/**
 * Número o texto destacado dentro de un `StatCard`.
 *
 * @param {Object} props
 * @param {boolean} [props.small=false]  true → tamaño mediano; false → grande.
 * @param {string} [props.className]     Clases extra (ej. para cambiar el color).
 * @param {React.ReactNode} props.children
 */
export function StatValue({ small = false, className = '', children }) {
  return (
    <div className={`mt-3 font-semibold text-ink ${small ? 'text-xl' : 'text-3xl'} ${className}`}>
      {children}
    </div>
  );
}

/**
 * Fila de una solicitud/registro: ícono a la izquierda, título y detalle en
 * el centro y (opcional) la etiqueta de estado a la derecha.
 *
 * @param {Object} props
 * @param {React.ComponentType} props.icon  Ícono de la solicitud.
 * @param {string} props.titulo             Título principal.
 * @param {string} props.detalle            Línea secundaria (fechas, duración, motivo…).
 * @param {'accepted'|'done'|'pending'|'review'|'rejected'} [props.estado]  Si se omite, no muestra etiqueta.
 */
export function RequestCard({ icon: Icon, titulo, detalle, estado }) {
  return (
    <div className="card flex items-center gap-4 p-4">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-panel-alt text-brand">
        <Icon size={20} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <h4 className="truncate text-sm font-semibold text-ink">{titulo}</h4>
        <p className="mt-0.5 text-xs text-muted">{detalle}</p>
      </div>
      {estado && <StatusBadge estado={estado} />}
    </div>
  );
}

/**
 * Encabezado de una sección: título y descripción a la izquierda y, a la
 * derecha, lo que se pase como `children` (normalmente un botón de acción).
 *
 * @param {Object} props
 * @param {string} props.titulo
 * @param {string} props.descripcion
 * @param {React.ReactNode} [props.children]  Elementos del lado derecho.
 */
export function SectionHead({ titulo, descripcion, children }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h3 className="text-xl font-semibold text-ink">{titulo}</h3>
        <p className="mt-1 text-sm text-muted">{descripcion}</p>
      </div>
      {children}
    </div>
  );
}

/**
 * Envoltorio de un campo de formulario: etiqueta (label) arriba y el
 * input/select/textarea (children) debajo.
 *
 * @param {Object} props
 * @param {string} props.label
 * @param {React.ReactNode} props.children  El control del formulario.
 */
export function Campo({ label, children }) {
  return (
    <label className="flex flex-col gap-1.5 text-xs text-muted">
      {label}
      {children}
    </label>
  );
}

/**
 * Formulario desplegable de nueva solicitud (permisos, vacaciones, horas extra).
 * Si `abierto` es false no pinta nada. Incluye los botones Enviar y Cancelar.
 *
 * @param {Object} props
 * @param {boolean} props.abierto                 Si el formulario está visible.
 * @param {(e: React.FormEvent) => void} props.onSubmit  Se ejecuta al enviar.
 * @param {() => void} props.onCancelar           Se ejecuta al pulsar Cancelar.
 * @param {React.ReactNode} props.children        Campos del formulario.
 * @param {string} props.enviarTexto              Texto del botón de enviar.
 * @param {React.ComponentType} props.EnviarIcon  Ícono del botón de enviar.
 */
export function FormularioSolicitud({ abierto, onSubmit, onCancelar, children, enviarTexto, EnviarIcon }) {
  if (!abierto) return null;
  return (
    <form onSubmit={onSubmit} className="card mb-5 grid gap-4 p-5">
      {children}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn-primary">
          <EnviarIcon size={16} aria-hidden="true" />
          {enviarTexto}
        </button>
        <button type="button" onClick={onCancelar} className="btn-secondary">
          Cancelar
        </button>
      </div>
    </form>
  );
}
