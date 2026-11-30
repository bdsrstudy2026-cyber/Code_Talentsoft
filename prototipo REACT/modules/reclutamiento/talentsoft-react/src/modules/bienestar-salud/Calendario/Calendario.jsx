import React, { useState, useEffect } from 'react';
import './Calendario.css';

const STORAGE_KEY = 'calendarEvents';

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const WEEK_DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

const ROLE_LABELS = {
  empleado: 'Empleado',
  jefe: 'Jefe',
  entrevistador: 'Entrevistador',
  administrador: 'Administrador',
  todos: 'Todos'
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
    role: 'entrevistador'
  },
  {
    id: 'demo-2',
    title: 'Reunión administrativa',
    date: '2026-08-27',
    time: '02:00 PM',
    description: 'Reunión de seguimiento administrativo.',
    role: 'jefe'
  }
];

function normalizeDateKey(value) {
  if (!value) return '';
  const raw = String(value).trim();
  const match = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : raw;
}

function dateToKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;
}

function parseTime12(time = '') {
  const raw = String(time).trim();
  let match = raw.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (match) {
    return {
      hour: String(Number(match[1])).padStart(2, '0'),
      minute: match[2],
      ampm: match[3].toUpperCase()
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
    year: 'numeric'
  });
}

export default function Calendario() {
  // Cargar eventos iniciales desde localStorage igual que tu calendario.js
  const [events, setEvents] = useState(() => {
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
  });

  const [currentMonth, setCurrentMonth] = useState(new Date(2026, 7, 1)); // Agosto 2026 como en tu prototipo
  const [selectedDayDetails, setSelectedDayDetails] = useState(null); // Fecha seleccionada para modal de detalle
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Estado del formulario de creación
  const [formData, setFormData] = useState({
    title: '',
    date: '',
    hour: '',
    minute: '',
    ampm: '',
    description: '',
    role: ''
  });

  // Sincronizar cambios con localStorage automáticamente
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  }, [events]);

  // Cerrar modales con tecla Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsCreateModalOpen(false);
        setSelectedDayDetails(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const openCreateModal = (dateStr = '') => {
    setFormData({
      title: '',
      date: dateStr,
      hour: '',
      minute: '',
      ampm: '',
      description: '',
      role: ''
    });
    setIsCreateModalOpen(true);
  };

  const closeCreateModal = () => {
    setIsCreateModalOpen(false);
  };

  const handleOpenCreateFromDay = () => {
    const date = selectedDayDetails || '';
    setSelectedDayDetails(null);
    openCreateModal(date);
  };

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!formData.hour || !formData.minute || !formData.ampm) return;

    const selectedTime = `${formData.hour}:${formData.minute} ${formData.ampm}`;
    const newEvent = {
      id: Date.now().toString(),
      title: formData.title.trim(),
      date: formData.date,
      time: selectedTime,
      description: formData.description.trim(),
      role: formData.role || 'todos'
    };

    if (!newEvent.title || !newEvent.date) return;

    setEvents((prev) => [...prev, newEvent]);

    const targetDate = new Date(`${newEvent.date}T00:00:00`);
    setCurrentMonth(new Date(targetDate.getFullYear(), targetDate.getMonth(), 1));
    closeCreateModal();
  };

  const handleDeleteEvent = (id) => {
    const target = events.find((x) => x.id === id);
    if (target && window.confirm(`¿Eliminar el evento "${target.title}"?`)) {
      setEvents((prev) => prev.filter((x) => x.id !== id));
    }
  };

  // Construcción de las 42 celdas del calendario (6 semanas completas)
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const todayKey = dateToKey(new Date());

  const calendarCells = Array.from({ length: 42 }, (_, i) => {
    const date = new Date(year, month, i - startOffset + 1);
    const dateKey = dateToKey(date);
    const isCurrentMonth = date.getMonth() === month;
    const isToday = dateKey === todayKey;

    const dayEvents = events
      .filter((e) => normalizeDateKey(e.date) === dateKey)
      .sort((a, b) => timeSortValue(a.time) - timeSortValue(b.time));

    return {
      date,
      dateKey,
      isCurrentMonth,
      isToday,
      dayEvents
    };
  });

  // Eventos del día abierto en el modal de detalles
  const selectedDayEvents = selectedDayDetails
    ? events
        .filter((e) => normalizeDateKey(e.date) === selectedDayDetails)
        .sort((a, b) => timeSortValue(a.time) - timeSortValue(b.time))
    : [];

  return (
    <section className="calendar-container">
      {/* Encabezado */}
      <header className="calendar-header">
        <div className="calendar-title">
          <h1>Calendario</h1>
          <p>Consulta tus eventos y actividades programadas.</p>
        </div>

        <button
          className="btn-create-event"
          type="button"
          onClick={() => openCreateModal()}
        >
          <i className="bx bx-plus"></i> Crear evento
        </button>

        <div className="calendar-controls">
          <button type="button" onClick={handleToday}>
            Hoy
          </button>
          <button type="button" aria-label="Mes anterior" onClick={handlePrevMonth}>
            ‹
          </button>
          <h2>
            {MONTH_NAMES[month]} {year}
          </h2>
          <button type="button" aria-label="Mes siguiente" onClick={handleNextMonth}>
            ›
          </button>
        </div>
      </header>

      {/* Cuadrícula del Calendario */}
      <section className="calendar">
        <div className="week-days">
          {WEEK_DAYS.map((dayName) => (
            <div key={dayName}>{dayName}</div>
          ))}
        </div>

        <div className="calendar-days">
          {calendarCells.map((cell) => (
            <div
              key={cell.dateKey}
              className={`day${cell.isCurrentMonth ? '' : ' other-month'}${
                cell.isToday ? ' today' : ''
              }`}
              onClick={() => setSelectedDayDetails(cell.dateKey)}
            >
              <span className="day-number">{cell.date.getDate()}</span>

              {cell.dayEvents.map((eventData) => {
                const timeText = eventData.time ? formatTime12(eventData.time) : 'Sin hora';
                const titleText = eventData.title || 'Evento';

                return (
                  <div
                    key={eventData.id}
                    className="event"
                    title={`${timeText} · ${titleText}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedDayDetails(normalizeDateKey(eventData.date));
                    }}
                  >
                    <span className="event-time">{timeText}</span>
                    <span className="event-separator"> · </span>
                    <span className="event-title">{titleText}</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      {/* Modal: Consultar eventos del día */}
      {selectedDayDetails && (
        <div
          className="modal-overlay active"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedDayDetails(null);
          }}
        >
          <div className="event-modal day-details-modal">
            <div className="modal-header">
              <div>
                <h2>Eventos del día</h2>
                <p className="modal-subtitle">{formatDateLong(selectedDayDetails)}</p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedDayDetails(null)}
              >
                ×
              </button>
            </div>

            <div className="day-events-list">
              {selectedDayEvents.length === 0 ? (
                <div className="empty-day-events">
                  <i className="bx bx-calendar-x"></i>
                  <h3>No hay eventos programados</h3>
                  <p>Este día está disponible para agregar una nueva actividad.</p>
                </div>
              ) : (
                selectedDayEvents.map((ev) => (
                  <article key={ev.id} className="day-event-card">
                    <div className="day-event-time">
                      {formatTime12(ev.time) || 'Sin hora'}
                    </div>
                    <div className="day-event-info">
                      <h3>{ev.title}</h3>
                      {ev.description && <p>{ev.description}</p>}
                      <span>
                        <i className="bx bx-group"></i>{' '}
                        {ROLE_LABELS[ev.role] || 'Sin especificar'}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn-delete-event"
                      title="Eliminar evento"
                      onClick={() => handleDeleteEvent(ev.id)}
                    >
                      <i className="bx bx-trash"></i>
                    </button>
                  </article>
                ))
              )}
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn-cancel"
                onClick={() => setSelectedDayDetails(null)}
              >
                Cerrar
              </button>
              <button
                type="button"
                className="btn-save"
                onClick={handleOpenCreateFromDay}
              >
                <i className="bx bx-plus"></i> Crear evento
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Crear evento */}
      {isCreateModalOpen && (
        <div
          className="modal-overlay active"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeCreateModal();
          }}
        >
          <div className="event-modal">
            <div className="modal-header">
              <h2>Crear evento</h2>
              <button type="button" className="modal-close" onClick={closeCreateModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleCreateSubmit}>
              <div className="form-group">
                <label htmlFor="event-title">Título del evento</label>
                <input
                  type="text"
                  id="event-title"
                  name="title"
                  placeholder="Ej: Reunión de equipo"
                  value={formData.title}
                  onChange={handleInputChange}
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
                    value={formData.date}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Hora</label>
                  <div className="time-selects">
                    <select
                      name="hour"
                      aria-label="Hora"
                      value={formData.hour}
                      onChange={handleInputChange}
                      required
                    >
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
                      value={formData.minute}
                      onChange={handleInputChange}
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
                      value={formData.ampm}
                      onChange={handleInputChange}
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
                  value={formData.description}
                  onChange={handleInputChange}
                ></textarea>
              </div>

              <div className="form-group">
                <label htmlFor="event-role">Dirigido a</label>
                <select
                  id="event-role"
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                >
                  <option value="">Seleccionar destinatario</option>
                  <option value="empleado">Empleado</option>
                  <option value="jefe">Jefe</option>
                  <option value="entrevistador">Entrevistador</option>
                  <option value="administrador">Administrador</option>
                  <option value="todos">Todos</option>
                </select>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={closeCreateModal}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-save">
                  Crear evento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}