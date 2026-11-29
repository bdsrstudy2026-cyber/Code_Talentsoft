/* =========================================================
   Marcacion — pestaña "Marcación" del módulo Asistencia.
   Muestra el reloj en vivo, las horas trabajadas del día, los
   botones de entrada / break / reunión / salida y el registro
   (log) de marcaciones del turno.
   La lógica del turno vive en hooks/useTurno.js.
   ========================================================= */
import { AlertCircle, Calendar, CheckCircle2, Clock, Coffee, List, LogIn, LogOut, PlayCircle, TrendingUp, Undo2, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import useReloj from './hooks/useReloj';
import useTurno, { META_HORAS_DIA } from './hooks/useTurno';
import { RequestCard, StatCard, StatValue, StatusBadge } from './ui';

/**
 * Convierte un Date en hora de 12 horas con AM/PM.
 * @param {Date} fecha
 * @returns {{hora: string, ampm: 'AM'|'PM'}} Ej: { hora: '02:35:09', ampm: 'PM' }
 */
function formatearReloj(fecha) {
  const h = fecha.getHours();
  const m = String(fecha.getMinutes()).padStart(2, '0');
  const s = String(fecha.getSeconds()).padStart(2, '0');
  // `h % 12 || 12` convierte 0 → 12 y 13..23 → 1..11 (formato de 12 horas).
  return { hora: `${String(h % 12 || 12).padStart(2, '0')}:${m}:${s}`, ampm: h >= 12 ? 'PM' : 'AM' };
}

/**
 * Botón grande de marcación (entrada, break, reunión, salida).
 * Cualquier otra prop (onClick, disabled…) se pasa directo al <button>.
 *
 * @param {Object} props
 * @param {string} props.color  Clase de color de fondo (ej. 'bg-emerald-600').
 * @param {React.ComponentType} props.icon  Ícono del botón.
 * @param {string} props.titulo  Texto principal.
 * @param {string} props.sub     Texto secundario pequeño.
 */
function BotonMarcacion({ color, icon: Icon, titulo, sub, ...props }) {
  return (
    <button
      type="button"
      className={`flex flex-col items-center rounded-xl px-4 py-5 text-white transition enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 ${color}`}
      {...props}
    >
      <Icon size={28} aria-hidden="true" />
      <span className="mt-2 font-semibold">{titulo}</span>
      <span className="mt-1 text-xs opacity-80">{sub}</span>
    </button>
  );
}

/**
 * Panel de marcación.
 *
 * @param {Object} props
 * @param {number} props.novedades  Cantidad de solicitudes creadas en Permisos,
 *                                  Vacaciones y Horas extra (viene de Asistencia.jsx).
 */
export default function Marcacion({ novedades }) {
  const { user } = useAuth();
  const ahora = useReloj();
  const { turno, horas, porcentaje, enPausa, entrada, pausa, volverAlTrabajo, salida, deshacerSalida } =
    useTurno(ahora.getTime(), user.id);

  const { hora, ampm } = formatearReloj(ahora);
  const fecha = ahora.toLocaleDateString('es-CO', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Textos y color del indicador según el estado actual del turno.
  let textoEstado = 'Aguardando entrada';
  let textoHoras = 'Aún no inicias tu turno de hoy';
  let punto = 'bg-muted';

  if (turno.turnoFinalizado) {
    textoEstado = 'Turno finalizado';
    textoHoras = `Turno finalizado · ${porcentaje}% de la meta diaria`;
  } else if (turno.actividad === 'break') {
    textoEstado = 'En break / almuerzo';
    textoHoras = 'En break — las horas no corren mientras tanto';
    punto = 'bg-amber-500';
  } else if (turno.actividad === 'reunion') {
    textoEstado = 'En reunión';
    textoHoras = 'En reunión — las horas no corren mientras tanto';
    punto = 'bg-blue-500';
  } else if (turno.entradaRegistrada) {
    textoEstado = 'Turno iniciado';
    textoHoras = `${porcentaje}% de la meta diaria`;
    punto = 'bg-emerald-500';
  }

  // true cuando no hay turno abierto: bloquea break, reunión y salida.
  const sinTurnoActivo = !turno.entradaRegistrada || turno.turnoFinalizado;

  return (
    <>
      {/* Tarjetas superiores: horas del día y novedades del mes */}
      <div className="mb-5 grid gap-5 md:grid-cols-2">
        <StatCard icon={TrendingUp} label="Horas trabajadas hoy" caption={textoHoras}>
          <StatValue>
            {horas.toFixed(1)}h <small className="text-sm font-normal text-muted">/ {META_HORAS_DIA}h</small>
          </StatValue>
          {/* Barra de progreso hacia la meta diaria */}
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-brand" style={{ width: `${porcentaje}%` }} />
          </div>
        </StatCard>

        <StatCard icon={AlertCircle} label="Novedades este mes">
          <StatValue>
            {novedades} <small className="text-sm font-normal text-muted">registros</small>
          </StatValue>
          <div className="mt-3">
            {novedades === 0 ? (
              <StatusBadge estado="accepted" icon={CheckCircle2}>
                Sin novedades
              </StatusBadge>
            ) : (
              <StatusBadge estado="pending" icon={Clock}>
                {novedades} pendiente{novedades > 1 ? 's' : ''}
              </StatusBadge>
            )}
          </div>
        </StatCard>
      </div>

      <div className="card p-6 sm:p-8">
        {/* Reloj en vivo y fecha */}
        <div className="text-4xl font-semibold text-ink sm:text-5xl">
          {hora} <span className="text-lg font-normal text-muted">{ampm}</span>
        </div>

        <div className="mt-1 flex items-center gap-1.5 text-sm capitalize text-muted">
          <Calendar size={15} aria-hidden="true" />
          {fecha}
        </div>

        <p className="mt-2 text-sm font-semibold text-brand">Hola, {user.name}</p>

        {/* Indicador de estado (aria-live avisa a lectores de pantalla cuando cambia) */}
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-panel-alt p-3 text-sm text-muted" aria-live="polite">
          <span className={`h-2 w-2 rounded-full ${punto}`} aria-hidden="true" />
          {textoEstado}
        </div>

        {/* Botones de marcación: se habilitan/deshabilitan según el estado del turno */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <BotonMarcacion
            color="bg-emerald-600"
            icon={LogIn}
            titulo="Registrar Entrada"
            sub="Inicio de turno"
            disabled={turno.entradaRegistrada}
            onClick={entrada}
          />
          <BotonMarcacion
            color="bg-amber-600"
            icon={Coffee}
            titulo="Break / Almuerzo"
            sub="Pausa programada"
            disabled={sinTurnoActivo || enPausa}
            onClick={() => pausa('break')}
          />
          <BotonMarcacion
            color="bg-blue-600"
            icon={Users}
            titulo="Reunión"
            sub="Actividad institucional"
            disabled={sinTurnoActivo || enPausa}
            onClick={() => pausa('reunion')}
          />
          <BotonMarcacion
            color="bg-red-600"
            icon={LogOut}
            titulo="Registrar Salida"
            sub="Fin de turno"
            disabled={sinTurnoActivo}
            onClick={salida}
          />
        </div>

        {/* Solo aparece mientras está en break o reunión */}
        {enPausa && (
          <button type="button" onClick={volverAlTrabajo} className="btn-secondary mt-4 w-full">
            <PlayCircle size={16} aria-hidden="true" />
            Volver al trabajo
          </button>
        )}

        {/* Solo aparece después de marcar la salida */}
        {turno.turnoFinalizado && (
          <button type="button" onClick={deshacerSalida} className="btn-secondary mt-4 w-full">
            <Undo2 size={16} aria-hidden="true" />
            Deshacer registro de salida
          </button>
        )}

        {/* Historial de marcaciones del turno (la más reciente arriba) */}
        <div className="mt-8 border-t border-line pt-5">
          <h4 className="mb-4 flex items-center gap-2 font-semibold text-ink">
            <List size={16} aria-hidden="true" />
            Registro del turno
          </h4>

          {turno.log.length === 0 ? (
            <div className="rounded-lg bg-panel-alt p-4 text-sm text-muted">Aún no hay marcaciones hoy.</div>
          ) : (
            <div className="flex flex-col gap-3">
              {turno.log.map((item, i) => (
                <RequestCard
                  key={`${item.hora}-${i}`}
                  icon={Clock}
                  titulo={item.titulo}
                  detalle={`Registrado a las ${item.hora}`}
                  estado="done"
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
