/* =========================================================
   Calendario — conversión de calendario.html + calendario.js

   · Los eventos se guardan en localStorage ("calendarEvents"), igual
     que en el prototipo HTML.
   · PERMISOS:
       - Administrador  → crea, edita y elimina eventos.
       - Demás roles    → solo lectura + botón "Confirmar visualización".
     Las confirmaciones se guardan por usuario en localStorage
     ("calendarConfirmations": { idEvento: { idUsuario: {nombre, fecha} } }).
   · Semana de lunes a domingo, 42 celdas (6 semanas) por mes.
   · Modal de "Eventos del día" + modal "Crear evento" (hora en 12 h).
   · El menú lateral, el modo claro/oscuro y la sesión ya los resuelve
     el AppLayout de la app, por eso aquí solo vive el contenido.
   ========================================================= */
import { useEffect, useMemo, useState } from 'react';
import { CalendarX, CheckCircle2, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { usePermisoEscritura } from '../permisos';
import { useConfirmar } from '../ConfirmDialog';
import './Calendario.css';

const STORAGE_KEY = 'calendarEvents';
const CONFIRM_KEY = 'calendarConfirmations'; // [NUEVO] confirmaciones de visualización por usuario

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const WEEK_DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

const ROLE_LABELS = {
  empleado: 'Empleado',
  jefe: 'Jefe',
  entrevistador: 'Entrevistador',
  administrador: 'Administrador',
  todos: 'Todos',
};

const HOURS_12 = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
const MINUTES_60 = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

const DEMO_EVENTS = [
  {
    id: 'demo-1',
    title: 'Revisión de candidatos',
    date: '2026-08-24',
    time: '09:00 AM',
    description: 'Revisión de candidatos pendientes.',
    role: 'entrevistador',
  },
  {
    id: 'demo-2',
    title: 'Reunión administrativa',
    date: '2026-08-27',
    time: '02:00 PM',
    description: 'Reunión de seguimiento administrativo.',
    role: 'jefe',
  },
];

const EMPTY_FORM = { title: '', date: '', hour: '', minute: '', ampm: '', description: '', role: '' };

/* ---------------------------------------------------------------
   Utilidades de fecha y hora
   --------------------------------------------------------------- */
function normalizeDateKey(value) {
  if (!value) return '';
  const raw = String(value).trim();
  const match = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : raw;
}

function dateToKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
}

/** "09:00 AM" | "14:30" → { hour: '09', minute: '00', ampm: 'AM' } */
function parseTime12(time = '') {
  const raw = String(time).trim();
  let match = raw.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (match) {
    return {
      hour: String(Number(match[1])).padStart(2, '0'),
      minute: match[2],
      ampm: match[3].toUpperCase(),
    };
  }
  match = raw.match(/^(\d{1,2}):(\d{2})$/);
  if (match) {
    let h = Number(match[1]);
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return { hour: String(h).padStart(2, '0'), minute: match[2], ampm };
  }
  return { hour: '', minute: '', ampm: '' };
}

function formatTime12(time = '') {
  const t = parseTime12(time);
  return t.hour && t.minute && t.ampm ? `${t.hour}:${t.minute} ${t.ampm}` : time || '';
}

/** Minutos desde las 00:00 (para ordenar los eventos de un día). */
function timeSortValue(time = '') {
  const t = parseTime12(time);
  if (!t.hour) return 9999;
  let h = Number(t.hour) % 12;
  if (t.ampm === 'PM') h += 12;
  return h * 60 + Number(t.minute);
}

function formatDateLong(dateStr) {
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function loadEvents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.map((e) => ({ ...e, date: normalizeDateKey(e.date) }))
        : [];
    }
    return DEMO_EVENTS;
  } catch (error) {
    console.error(error);
    return [];
  }
}

// [NUEVO] Confirmaciones: { [idEvento]: { [idUsuario]: { nombre, fecha } } }
function loadConfirmations() {
  try {
    const raw = localStorage.getItem(CONFIRM_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

/* ===============================================================
   Componente principal
   =============================================================== */
export default function Calendario() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [confirmar, dialogoConfirmar] = useConfirmar(); // cuadro de confirmación al eliminar

  // [ROL: Solo Admin] true únicamente para el Administrador; el resto del módulo es de lectura.
  const puedeGestionar = usePermisoEscritura('calendario');
  const idUsuario = String(user?.id ?? user?.email ?? '');

  const [events, setEvents] = useState(loadEvents);
  // [NUEVO] Estado de confirmaciones de visualización
  const [confirmaciones, setConfirmaciones] = useState(loadConfirmations);
  // [ROL: Solo Admin] id del evento que se está editando (null = creando uno nuevo)
  const [editingId, setEditingId] = useState(null);
  // El prototipo arrancaba en Agosto 2026 (donde están los eventos de ejemplo).
  // Para abrir siempre en el mes actual usa:  new Date(hoy.getFullYear(), hoy.getMonth(), 1)
  const [currentMonth, setCurrentMonth] = useState(() => {
  const hoy = new Date();
  return new Date(hoy.getFullYear(), hoy.getMonth(), 1);
});
  const [selectedDay, setSelectedDay] = useState(null); // 'YYYY-MM-DD' del modal de detalle
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  // Guarda en localStorage cada vez que cambian los eventos.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    } catch (error) {
      console.error('No se pudieron guardar los eventos:', error);
    }
  }, [events]);

  // [NUEVO] Guarda las confirmaciones en localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CONFIRM_KEY, JSON.stringify(confirmaciones));
    } catch (error) {
      console.error('No se pudieron guardar las confirmaciones:', error);
    }
  }, [confirmaciones]);

  // Esc cierra el modal que esté abierto.
  useEffect(() => {
    if (!createOpen && !selectedDay) return undefined;
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      setCreateOpen(false);
      setSelectedDay(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [createOpen, selectedDay]);

  /* ---------- Cuadrícula del mes (42 celdas) ---------- */
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const cells = useMemo(() => {
    const startOffset = (new Date(year, month, 1).getDay() + 6) % 7; // lunes = 0
    const todayKey = dateToKey(new Date());

    return Array.from({ length: 42 }, (_, i) => {
      const date = new Date(year, month, i - startOffset + 1);
      const key = dateToKey(date);
      return {
        key,
        day: date.getDate(),
        isCurrentMonth: date.getMonth() === month,
        isToday: key === todayKey,
        events: events
          .filter((e) => normalizeDateKey(e.date) === key)
          .sort((a, b) => timeSortValue(a.time) - timeSortValue(b.time)),
      };
    });
  }, [events, year, month]);

  const selectedDayEvents = selectedDay
    ? events
        .filter((e) => normalizeDateKey(e.date) === selectedDay)
        .sort((a, b) => timeSortValue(a.time) - timeSortValue(b.time))
    : [];

  /* ---------- Navegación entre meses ---------- */
  const goPrev = () => setCurrentMonth(new Date(year, month - 1, 1));
  const goNext = () => setCurrentMonth(new Date(year, month + 1, 1));
  const goToday = () => {
    const d = new Date();
    setCurrentMonth(new Date(d.getFullYear(), d.getMonth(), 1));
  };

  /* ---------- Modal "Crear evento" ---------- */
  // [ROL: Solo Admin] Crear evento
  const openCreate = (dateStr = '') => {
    if (!puedeGestionar) return;
    setEditingId(null);
    setForm({ ...EMPTY_FORM, date: dateStr });
    setCreateOpen(true);
  };

  // [ROL: Solo Admin] Editar evento (reutiliza el mismo modal, precargado)
  const openEdit = (ev) => {
    if (!puedeGestionar) return;
    const t = parseTime12(ev.time);
    setEditingId(ev.id);
    setForm({
      title: ev.title || '',
      date: normalizeDateKey(ev.date),
      hour: t.hour,
      minute: t.minute,
      ampm: t.ampm,
      description: ev.description || '',
      role: ev.role || '',
    });
    setSelectedDay(null);
    setCreateOpen(true);
  };

  const closeCreate = () => {
    setCreateOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };
  const createFromDay = () => {
    const date = selectedDay || '';
    setSelectedDay(null);
    openCreate(date);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!puedeGestionar) return; // [ROL: Solo Admin] defensa extra: nadie más guarda eventos
    const time = form.hour && form.minute && form.ampm ? `${form.hour}:${form.minute} ${form.ampm}` : '';
    const title = form.title.trim();
    if (!title || !form.date || !time) return;

    const newEvent = {
      id: editingId ?? Date.now().toString(),
      title,
      date: form.date,
      time,
      description: form.description.trim(),
      role: form.role || 'todos',
    };

    if (editingId) {
      // [ROL: Solo Admin] Editar: si cambia la fecha u hora, las confirmaciones previas ya no aplican.
      const previo = events.find((x) => x.id === editingId);
      if (previo && (normalizeDateKey(previo.date) !== newEvent.date || previo.time !== newEvent.time)) {
        setConfirmaciones((prev) => {
          const { [editingId]: _omitido, ...resto } = prev;
          return resto;
        });
      }
      setEvents((prev) => prev.map((x) => (x.id === editingId ? newEvent : x)));
      showToast('Evento actualizado.');
    } else {
      setEvents((prev) => [...prev, newEvent]);
    }
    // Salta al mes del evento guardado.
    const target = new Date(`${newEvent.date}T00:00:00`);
    setCurrentMonth(new Date(target.getFullYear(), target.getMonth(), 1));
    closeCreate();
  };

  // [ROL: Solo Admin] Eliminar evento
  const handleDelete = async (id) => {
    if (!puedeGestionar) return;
    const target = events.find((x) => x.id === id);
    if (target && (await confirmar(`¿Eliminar el evento "${target.title}"?`))) {
      setEvents((prev) => prev.filter((x) => x.id !== id));
      setConfirmaciones((prev) => {
        const { [id]: _omitido, ...resto } = prev;
        return resto;
      });
    }
  };

  // [NUEVO] Confirmar visualización (roles de solo lectura): se guarda por usuario
  const confirmarVisualizacion = (ev) => {
    if (puedeGestionar || !idUsuario) return; // el admin gestiona; no confirma
    setConfirmaciones((prev) => ({
      ...prev,
      [ev.id]: {
        ...(prev[ev.id] || {}),
        [idUsuario]: { nombre: user?.name || '', fecha: new Date().toISOString() },
      },
    }));
    showToast(`Confirmaste que viste "${ev.title}".`);
  };

  const confirmadoPorMi = (id) => !!confirmaciones[id]?.[idUsuario];

  return (
    <div className="calendario-page">
      <section className="calendar-container">
        {/* ---------- Encabezado ---------- */}
        <header className="calendar-header">
          <div className="calendar-title">
            <h1>Calendario</h1>
            <p>
              {puedeGestionar
                ? 'Programa y administra los eventos y actividades.'
                : 'Consulta tus eventos y confirma que los viste.'}
            </p>
          </div>

          {/* [ROL: Solo Admin] Botón Crear evento */}
          {puedeGestionar && (
            <button className="btn-create-event" type="button" onClick={() => openCreate()}>
              <Plus aria-hidden="true" /> Crear evento
            </button>
          )}

          <div className="calendar-controls">
            <button type="button" onClick={goToday}>
              Hoy
            </button>
            <button type="button" aria-label="Mes anterior" onClick={goPrev}>
              ‹
            </button>
            <h2>
              {MONTH_NAMES[month]} {year}
            </h2>
            <button type="button" aria-label="Mes siguiente" onClick={goNext}>
              ›
            </button>
          </div>
        </header>

        {/* ---------- Cuadrícula ---------- */}
        <section className="calendar">
          <div className="week-days">
            {WEEK_DAYS.map((name) => (
              <div key={name}>{name}</div>
            ))}
          </div>

          <div className="calendar-days">
            {cells.map((cell) => (
              <div
                key={cell.key}
                className={`day${cell.isCurrentMonth ? '' : ' other-month'}${cell.isToday ? ' today' : ''}`}
                onClick={() => setSelectedDay(cell.key)}
              >
                <span className="day-number">{cell.day}</span>

                {cell.events.map((ev) => {
                  const timeText = ev.time ? formatTime12(ev.time) : 'Sin hora';
                  const titleText = ev.title || 'Evento';
                  return (
                    <div
                      key={ev.id}
                      className="event"
                      title={`${timeText} · ${titleText}${!puedeGestionar && confirmadoPorMi(ev.id) ? ' (confirmado)' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedDay(normalizeDateKey(ev.date));
                      }}
                    >
                      <span className="event-time">{timeText}</span>
                      <span className="event-separator"> · </span>
                      <span className="event-title">{titleText}</span>
                      {/* [NUEVO] Marca de visualización confirmada (solo roles de lectura) */}
                      {!puedeGestionar && confirmadoPorMi(ev.id) && (
                        <CheckCircle2 className="event-confirmed-mark" aria-label="Visualización confirmada" />
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Modal: eventos del día ---------- */}
        {selectedDay && (
          <div
            className="modal-overlay active"
            onClick={(e) => e.target === e.currentTarget && setSelectedDay(null)}
          >
            <div className="event-modal day-details-modal" role="dialog" aria-modal="true">
              <div className="modal-header">
                <div>
                  <h2>Eventos del día</h2>
                  <p className="modal-subtitle">{formatDateLong(selectedDay)}</p>
                </div>
                <button
                  type="button"
                  className="modal-close"
                  aria-label="Cerrar"
                  onClick={() => setSelectedDay(null)}
                >
                  ×
                </button>
              </div>

              <div className="day-events-list">
                {selectedDayEvents.length === 0 ? (
                  <div className="empty-day-events">
                    <CalendarX aria-hidden="true" />
                    <h3>No hay eventos programados</h3>
                    <p>
                      {puedeGestionar
                        ? 'Este día está disponible para agregar una nueva actividad.'
                        : 'No hay actividades programadas para este día.'}
                    </p>
                  </div>
                ) : (
                  selectedDayEvents.map((ev) => (
                    <article key={ev.id} className="day-event-card">
                      <div className="day-event-time">{formatTime12(ev.time) || 'Sin hora'}</div>
                      <div className="day-event-info">
                        <h3>{ev.title}</h3>
                        {ev.description && <p>{ev.description}</p>}
                        <span>
                          <Users aria-hidden="true" /> {ROLE_LABELS[ev.role] || 'Sin especificar'}
                        </span>
                        {/* [ROL: Solo Admin] Resumen de quiénes confirmaron */}
                        {puedeGestionar && (
                          <span
                            className="confirm-count"
                            title={
                              Object.values(confirmaciones[ev.id] || {})
                                .map((c) => c.nombre)
                                .join(', ') || 'Nadie ha confirmado todavía'
                            }
                          >
                            <CheckCircle2 aria-hidden="true" />{' '}
                            {Object.keys(confirmaciones[ev.id] || {}).length} confirmaron
                          </span>
                        )}
                      </div>

                      <div className="day-event-actions">
                        {puedeGestionar ? (
                          <>
                            {/* [ROL: Solo Admin] Editar / Eliminar evento */}
                            <button
                              type="button"
                              className="btn-edit-event"
                              title="Editar evento"
                              aria-label={`Editar ${ev.title}`}
                              onClick={() => openEdit(ev)}
                            >
                              <Pencil aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="btn-delete-event"
                              title="Eliminar evento"
                              aria-label={`Eliminar ${ev.title}`}
                              onClick={() => handleDelete(ev.id)}
                            >
                              <Trash2 aria-hidden="true" />
                            </button>
                          </>
                        ) : confirmadoPorMi(ev.id) ? (
                          // [NUEVO] Estado ya confirmado
                          <span className="btn-confirm-event confirmed">
                            <CheckCircle2 aria-hidden="true" /> Visualización confirmada
                          </span>
                        ) : (
                          // [NUEVO] Botón confirmar visualización
                          <button
                            type="button"
                            className="btn-confirm-event"
                            onClick={() => confirmarVisualizacion(ev)}
                          >
                            <CheckCircle2 aria-hidden="true" /> Confirmar visualización
                          </button>
                        )}
                      </div>
                    </article>
                  ))
                )}
              </div>

              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={() => setSelectedDay(null)}>
                  Cerrar
                </button>
                {/* [ROL: Solo Admin] Crear evento desde el día seleccionado */}
                {puedeGestionar && (
                  <button type="button" className="btn-save" onClick={createFromDay}>
                    <Plus aria-hidden="true" /> Crear evento
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ---------- Modal: crear / editar evento ---------- */}
        {/* [ROL: Solo Admin] El formulario ni siquiera se monta para los demás roles */}
        {puedeGestionar && createOpen && (
          <div
            className="modal-overlay active"
            onClick={(e) => e.target === e.currentTarget && closeCreate()}
          >
            <div className="event-modal" role="dialog" aria-modal="true">
              <div className="modal-header">
                <h2>{editingId ? 'Editar evento' : 'Crear evento'}</h2>
                <button type="button" className="modal-close" aria-label="Cerrar" onClick={closeCreate}>
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="event-title">Título del evento</label>
                  <input
                    type="text"
                    id="event-title"
                    name="title"
                    placeholder="Ej: Reunión de equipo"
                    value={form.title}
                    onChange={handleChange}
                    autoFocus
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="event-date">Fecha</label>
                    <input
                      type="date"
                      id="event-date"
                      name="date"
                      value={form.date}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Hora</label>
                    <div className="time-selects">
                      <select name="hour" aria-label="Hora" value={form.hour} onChange={handleChange} required>
                        <option value="">Hora</option>
                        {HOURS_12.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                      <span>:</span>
                      <select
                        name="minute"
                        aria-label="Minutos"
                        value={form.minute}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Min</option>
                        {MINUTES_60.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                      <select
                        name="ampm"
                        aria-label="AM o PM"
                        value={form.ampm}
                        onChange={handleChange}
                        required
                      >
                        <option value="">AM/PM</option>
                        <option value="AM">AM</option>
                        <option value="PM">PM</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="event-description">Descripción</label>
                  <textarea
                    id="event-description"
                    name="description"
                    placeholder="Escribe los detalles del evento..."
                    value={form.description}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="event-role">Dirigido a</label>
                  <select id="event-role" name="role" value={form.role} onChange={handleChange}>
                    <option value="">Seleccionar destinatario</option>
                    {Object.entries(ROLE_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-actions">
                  <button type="button" className="btn-cancel" onClick={closeCreate}>
                    Cancelar
                  </button>
                  <button type="submit" className="btn-save">
                    {editingId ? 'Guardar cambios' : 'Crear evento'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </section>

      {dialogoConfirmar}
    </div>
  );
}
