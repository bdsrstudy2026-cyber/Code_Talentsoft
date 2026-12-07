/* =========================================================
   Capacitación — conversión de capacitacion.html + capacitacion.js

   Cuatro secciones: Videos · Documentos · En vivo · Evaluación.

   PERMISOS:
     - Administrador y Reclutador → crean, editan y eliminan contenido.
     - Demás roles                → solo ven y abren el contenido.
   Cada una guarda su contenido en localStorage con las mismas
   llaves del prototipo (capacitacionVideos, capacitacionDocumentos,
   capacitacionEnVivo, capacitacionEvaluaciones).
   ========================================================= */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Pencil,
  Play,
  Plus,
  Radio,
  SquarePen,
  Trash2,
  Video,
  FileText,
} from 'lucide-react';
import { usePermisoEscritura } from '../permisos';
import { useConfirmar } from '../ConfirmDialog';
import './Capacitacion.css';

const STORAGE_KEYS = {
  videos: 'capacitacionVideos',
  documentos: 'capacitacionDocumentos',
  envivo: 'capacitacionEnVivo',
  evaluacion: 'capacitacionEvaluaciones',
};

const SECCIONES = {
  videos: { icono: '🎥', nombre: 'Videos' },
  documentos: { icono: '📄', nombre: 'Documentos' },
  envivo: { icono: '🔴', nombre: 'En Vivo' },
};

const TITULOS_MODAL = {
  videos: ['Agregar video', 'Editar video'],
  documentos: ['Agregar documento', 'Editar documento'],
  envivo: ['Agregar sesión en vivo', 'Editar sesión en vivo'],
  evaluacion: ['Publicar nueva evaluación', 'Editar evaluación'],
};

const OPCIONES = [
  { id: 'videos', Icon: Video, titulo: 'Videos', texto: 'Consulta los videos de capacitación disponibles.' },
  { id: 'documentos', Icon: FileText, titulo: 'Documentos', texto: 'Accede a manuales y documentos de apoyo.' },
  { id: 'envivo', Icon: Radio, titulo: 'En Vivo', texto: 'Consulta y participa en las capacitaciones en vivo.' },
  { id: 'evaluacion', Icon: SquarePen, titulo: 'Evaluación', texto: 'Realiza la evaluación de los contenidos aprendidos.' },
];

const HOURS_12 = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
const MINUTES_60 = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

const EMPTY_FORM = { titulo: '', descripcion: '', fecha: '', hour: '', minute: '', ampm: '', enlace: '' };

/* ---------------------------------------------------------------
   [NUEVO] Contenido de ejemplo: se carga SOLO la primera vez (cuando aún
   no existe la llave en localStorage) para que ninguna sección aparezca
   vacía. Reemplázalo desde la interfaz (Admin / Reclutador) o aquí.
   --------------------------------------------------------------- */
const CONTENIDO_INICIAL = {
  videos: [
    {
      id: 'demo-video-1',
      titulo: 'Inducción a la empresa',
      descripcion: 'Conoce la misión, la visión y los valores de la organización.',
      enlace: 'https://example.com/capacitacion/induccion',
    },
    {
      id: 'demo-video-2',
      titulo: 'Seguridad y salud en el trabajo',
      descripcion: 'Normas básicas de seguridad y uso de elementos de protección personal.',
      enlace: 'https://example.com/capacitacion/sst',
    },
  ],
  documentos: [
    {
      id: 'demo-doc-1',
      titulo: 'Manual del colaborador',
      descripcion: 'Políticas, beneficios y canales de comunicación internos.',
      enlace: 'https://example.com/capacitacion/manual-colaborador.pdf',
    },
    {
      id: 'demo-doc-2',
      titulo: 'Reglamento interno de trabajo',
      descripcion: 'Derechos, deberes y procedimientos del personal.',
      enlace: 'https://example.com/capacitacion/reglamento.pdf',
    },
  ],
  envivo: [
    {
      id: 'demo-vivo-1',
      titulo: 'Taller de pausas activas',
      descripcion: 'Sesión práctica en vivo con el equipo de salud ocupacional.',
      fecha: '2026-12-15',
      hora: '09:00 AM',
      enlace: 'https://example.com/capacitacion/en-vivo',
    },
  ],
  evaluacion: [
    {
      id: 'demo-eval-1',
      enlace: 'https://example.com/capacitacion/evaluacion',
      fecha: '2026-08-01T12:00:00.000Z',
    },
  ],
};

/* ---------------------------------------------------------------
   Almacenamiento
   --------------------------------------------------------------- */
function loadItems(type) {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS[type]);
    if (raw !== null) return JSON.parse(raw);
    // [NUEVO] Primera carga: se siembra el contenido de ejemplo
    localStorage.setItem(STORAGE_KEYS[type], JSON.stringify(CONTENIDO_INICIAL[type]));
    return CONTENIDO_INICIAL[type];
  } catch (error) {
    console.error('No se pudieron leer los datos guardados:', error);
    return CONTENIDO_INICIAL[type] ?? [];
  }
}

function saveItems(type, items) {
  try {
    localStorage.setItem(STORAGE_KEYS[type], JSON.stringify(items));
  } catch (error) {
    console.error('No se pudieron guardar los datos:', error);
  }
}

/* ---------------------------------------------------------------
   Utilidades
   --------------------------------------------------------------- */
function parseTime12(time = '') {
  const raw = String(time).trim();
  let m = raw.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (m) return { hour: String(Number(m[1])).padStart(2, '0'), minute: m[2], ampm: m[3].toUpperCase() };
  m = raw.match(/^(\d{1,2}):(\d{2})$/);
  if (m) {
    let h = Number(m[1]);
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return { hour: String(h).padStart(2, '0'), minute: m[2], ampm };
  }
  return { hour: '', minute: '', ampm: '' };
}

function formatTime12(time = '') {
  const t = parseTime12(time);
  return t.hour && t.minute && t.ampm ? `${t.hour}:${t.minute} ${t.ampm}` : time || '';
}

function formatearFecha(iso) {
  return new Date(iso).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' });
}

/** Solo permite enlaces http(s); cualquier otro esquema (p. ej. javascript:) se descarta. */
function safeHref(url = '') {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? url : '#';
  } catch {
    return '#';
  }
}

function getYouTubeThumbnail(url) {
  try {
    const parsed = new URL(url);
    let id = '';

    if (parsed.hostname.includes('youtu.be')) {
      id = parsed.pathname.replace('/', '').split('/')[0];
    } else if (parsed.hostname.includes('youtube.com')) {
      id = parsed.searchParams.get('v') || '';
      if (!id && parsed.pathname.includes('/shorts/')) id = parsed.pathname.split('/shorts/')[1].split('/')[0];
      if (!id && parsed.pathname.includes('/embed/')) id = parsed.pathname.split('/embed/')[1].split('/')[0];
    }

    return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
  } catch {
    return null;
  }
}

/** Ejecuta `onEscape` al pulsar Esc mientras `activo` sea true. */
function useEscape(activo, onEscape) {
  useEffect(() => {
    if (!activo) return undefined;
    const onKeyDown = (e) => e.key === 'Escape' && onEscape();
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activo, onEscape]);
}

/* ---------------------------------------------------------------
   Botones Editar / Eliminar de cada elemento
   --------------------------------------------------------------- */
function ActionButtons({ onEdit, onDelete, puedeGestionar }) {
  // [ROL: Admin y Reclutador] Editar / Eliminar: no se renderizan para los demás roles
  if (!puedeGestionar) return null;
  return (
    <div className="contenido-actions">
      <button className="btn-editar" type="button" onClick={onEdit}>
        <Pencil aria-hidden="true" /> Editar
      </button>
      <button className="btn-eliminar" type="button" onClick={onDelete}>
        <Trash2 aria-hidden="true" /> Eliminar
      </button>
    </div>
  );
}

/* ===============================================================
   Componente principal
   =============================================================== */
export default function Capacitacion() {
  const navigate = useNavigate();
  const [confirmar, dialogoConfirmar] = useConfirmar(); // cuadro de confirmación al eliminar

  // [ROL: Admin y Reclutador] true solo para esos dos roles; el resto consume el contenido
  const puedeGestionar = usePermisoEscritura('capacitacion');

  // null = pantalla de opciones | 'videos' | 'documentos' | 'envivo' | 'evaluacion'
  const [vista, setVista] = useState(null);
  const [data, setData] = useState(() => ({
    videos: loadItems('videos'),
    documentos: loadItems('documentos'),
    envivo: loadItems('envivo'),
    evaluacion: loadItems('evaluacion'),
  }));

  // Modal: { type, item } (item = null al crear)
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  /** Actualiza una lista y la guarda en localStorage. */
  const updateItems = (type, updater) => {
    setData((prev) => {
      const next = updater(prev[type]);
      saveItems(type, next);
      return { ...prev, [type]: next };
    });
  };

  /* ---------- Modal ---------- */
  // [ROL: Admin y Reclutador] Crear / editar contenido
  const openModal = (type, item = null) => {
    if (!puedeGestionar) return;
    const t = parseTime12(item?.hora || '');
    setForm({
      titulo: item?.titulo || '',
      descripcion: item?.descripcion || '',
      fecha: item?.fecha || '',
      hour: t.hour,
      minute: t.minute,
      ampm: t.ampm,
      enlace: item?.enlace || '',
    });
    setModal({ type, item });
  };

  const closeModal = () => {
    setModal(null);
    setForm(EMPTY_FORM);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!modal || !puedeGestionar) return; // defensa extra: nadie más guarda contenido
    const { type, item: editing } = modal;
    const enlace = form.enlace.trim();

    if (type === 'evaluacion') {
      updateItems('evaluacion', (items) => {
        if (editing) {
          // Al editar se conserva la fecha de publicación original.
          return items.map((it) => (it.id === editing.id ? { ...it, enlace } : it));
        }
        return [...items, { id: Date.now().toString(), enlace, fecha: new Date().toISOString() }];
      });
    } else {
      const nuevo = {
        id: editing?.id || Date.now().toString(),
        titulo: form.titulo.trim(),
        descripcion: form.descripcion.trim(),
        enlace,
      };
      if (type === 'envivo') {
        nuevo.fecha = form.fecha;
        nuevo.hora = form.hour && form.minute && form.ampm ? `${form.hour}:${form.minute} ${form.ampm}` : '';
      }
      updateItems(type, (items) =>
        editing ? items.map((it) => (it.id === editing.id ? nuevo : it)) : [...items, nuevo],
      );
    }
    closeModal();
  };

  // [ROL: Admin y Reclutador] Eliminar contenido
  const handleDelete = async (type, id) => {
    if (!puedeGestionar) return;
    const item = data[type].find((it) => it.id === id);
    if (!item) return;
    const nombre = item.titulo || 'esta evaluación';
    if (!(await confirmar(`¿Seguro que deseas eliminar "${nombre}"?\n\nEsta acción no se puede deshacer.`))) return;
    updateItems(type, (items) => items.filter((it) => it.id !== id));
  };

  /* ---------- Cerrar modal con Esc ---------- */
  // (se registra solo mientras el modal está abierto)
  const modalAbierto = !!modal;
  useEscape(modalAbierto, closeModal);

  /* =============================================================
     VISTA: Videos / Documentos / En vivo
     ============================================================= */
  const renderSeccion = (type) => {
    const info = SECCIONES[type];
    const items = data[type].slice().reverse(); // lo más reciente primero
    const esVideo = type === 'videos' || type === 'envivo';

    return (
      <>
        <button className="volver" type="button" onClick={() => setVista(null)}>
          ← Volver
        </button>

        <div className="contenido-header">
          <h2>
            {info.icono} {info.nombre}
          </h2>
          {/* [ROL: Admin y Reclutador] Formulario para agregar contenido (Videos / Documentos / En vivo) */}
          {puedeGestionar && (
            <button className="btn-agregar" type="button" onClick={() => openModal(type)}>
              + Agregar
            </button>
          )}
        </div>

        <div className="lista-contenido">
          {items.length === 0 ? (
            <p className="sin-contenido">
              {puedeGestionar ? 'Aún no hay contenido agregado.' : 'Aún no hay contenido disponible.'}
            </p>
          ) : (
            items.map((item) => {
              const thumbnail = esVideo ? getYouTubeThumbnail(item.enlace) : null;
              const href = safeHref(item.enlace);
              return (
                <div className="contenido-item" key={item.id}>
                  {thumbnail ? (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="video-thumbnail">
                      <img src={thumbnail} alt={`Miniatura de ${item.titulo}`} loading="lazy" />
                      <span className="play-overlay">
                        <Play aria-hidden="true" />
                      </span>
                      {type === 'envivo' && <span className="live-badge">EN VIVO</span>}
                    </a>
                  ) : (
                    esVideo && (
                      <div className="video-thumbnail video-placeholder">
                        {type === 'envivo' ? <Radio aria-hidden="true" /> : <Video aria-hidden="true" />}
                        {type === 'envivo' && <span className="live-badge">EN VIVO</span>}
                      </div>
                    )
                  )}

                  <div className="contenido-item-body">
                    <h3>{item.titulo}</h3>
                    {item.descripcion && <p>{item.descripcion}</p>}
                    {type === 'envivo' && item.fecha && (
                      <p className="meta">
                        📅 {item.fecha}
                        {item.hora ? ` · ${formatTime12(item.hora)}` : ''}
                      </p>
                    )}
                    <a href={href} target="_blank" rel="noopener noreferrer" className="enlace-item">
                      Abrir enlace →
                    </a>
                    {/* [ROL: Admin y Reclutador] Editar / Eliminar */}
                    <ActionButtons
                      puedeGestionar={puedeGestionar}
                      onEdit={() => openModal(type, item)}
                      onDelete={() => handleDelete(type, item.id)}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </>
    );
  };

  /* =============================================================
     VISTA: Evaluación
     ============================================================= */
  const renderEvaluacion = () => {
    const evaluaciones = data.evaluacion.slice().sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    const actual = evaluaciones[0];
    const anteriores = evaluaciones.slice(1);

    return (
      <>
        <button className="volver" type="button" onClick={() => setVista(null)}>
          ← Volver
        </button>

        <div className="contenido-header">
          <h2>📝 Evaluación</h2>
          {/* [ROL: Admin y Reclutador] Formulario para publicar una evaluación */}
          {puedeGestionar && (
            <button className="btn-agregar" type="button" onClick={() => openModal('evaluacion')}>
              + Nueva evaluación
            </button>
          )}
        </div>

        {actual ? (
          <div className="evaluacion-actual">
            <span className="etiqueta-actual">Evaluación actual</span>
            <p className="meta">Publicada el {formatearFecha(actual.fecha)}</p>
            <a href={safeHref(actual.enlace)} target="_blank" rel="noopener noreferrer" className="btn-ir-evaluacion">
              Ir a la evaluación →
            </a>
            <ActionButtons
              puedeGestionar={puedeGestionar}
              onEdit={() => openModal('evaluacion', actual)}
              onDelete={() => handleDelete('evaluacion', actual.id)}
            />
          </div>
        ) : (
          <p className="sin-contenido">Aún no se ha publicado ninguna evaluación.</p>
        )}

        {anteriores.length > 0 && (
          <>
            <h3 className="subtitulo-historial">Evaluaciones anteriores</h3>
            <div className="lista-contenido">
              {anteriores.map((ev) => (
                <div className="contenido-item" key={ev.id}>
                  <p className="meta">Publicada el {formatearFecha(ev.fecha)}</p>
                  <a href={safeHref(ev.enlace)} target="_blank" rel="noopener noreferrer" className="enlace-item">
                    Abrir enlace →
                  </a>
                  <ActionButtons
                    puedeGestionar={puedeGestionar}
                    onEdit={() => openModal('evaluacion', ev)}
                    onDelete={() => handleDelete('evaluacion', ev.id)}
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </>
    );
  };

  /* =============================================================
     MODAL genérico (agregar / editar)
     ============================================================= */
  const renderModal = () => {
    if (!modal || !puedeGestionar) return null; // [ROL: Admin y Reclutador] el modal no existe para los demás
    const { type, item } = modal;
    const esEvaluacion = type === 'evaluacion';
    const esEnVivo = type === 'envivo';

    return (
      <div className="modal-overlay active" onClick={(e) => e.target === e.currentTarget && closeModal()}>
        <div className="event-modal" role="dialog" aria-modal="true">
          <div className="modal-header">
            <h2>{TITULOS_MODAL[type][item ? 1 : 0]}</h2>
            <button type="button" className="modal-close" aria-label="Cerrar" onClick={closeModal}>
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {!esEvaluacion && (
              <>
                <div className="form-group">
                  <label htmlFor="content-titulo">Título</label>
                  <input
                    type="text"
                    id="content-titulo"
                    name="titulo"
                    placeholder="Ej: Introducción al sistema"
                    value={form.titulo}
                    onChange={handleChange}
                    autoFocus
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="content-descripcion">Descripción</label>
                  <textarea
                    id="content-descripcion"
                    name="descripcion"
                    placeholder="Breve descripción del contenido..."
                    value={form.descripcion}
                    onChange={handleChange}
                  />
                </div>
              </>
            )}

            {esEnVivo && (
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="content-fecha">Fecha</label>
                  <input
                    type="date"
                    id="content-fecha"
                    name="fecha"
                    value={form.fecha}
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
                    <select name="minute" aria-label="Minutos" value={form.minute} onChange={handleChange} required>
                      <option value="">Min</option>
                      {MINUTES_60.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                    <select name="ampm" aria-label="AM o PM" value={form.ampm} onChange={handleChange} required>
                      <option value="">AM/PM</option>
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="content-enlace">
                {esEvaluacion ? 'Enlace del formulario (Google Forms)' : 'Enlace'}
              </label>
              <input
                type="url"
                id="content-enlace"
                name="enlace"
                placeholder={esEvaluacion ? 'https://forms.google.com/...' : 'https://...'}
                value={form.enlace}
                onChange={handleChange}
                autoFocus={esEvaluacion}
                required
              />
            </div>

            <div className="form-actions">
              <button type="button" className="btn-cancel" onClick={closeModal}>
                Cancelar
              </button>
              <button type="submit" className="btn-save">
                Guardar
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  /* =============================================================
     RENDER
     ============================================================= */
  return (
    <div className="capacitacion-page">
      <div className="capacitacion-container">
        {vista === null ? (
          <>
            <div className="page-header">
              <div className="page-header-top">
                <div>
                  <h1>Capacitación</h1>
                  <p className="descripcion">
                    {puedeGestionar
                      ? 'Publica y administra los recursos de capacitación.'
                      : 'Accede a los recursos disponibles para tu capacitación.'}
                  </p>
                </div>
                <button type="button" className="btn-back-user" onClick={() => navigate('/usuario')}>
                  <ArrowLeft aria-hidden="true" /> Regresar a Usuario
                </button>
              </div>
            </div>

            <div className="opciones">
              {OPCIONES.map(({ id, Icon, titulo, texto }) => (
                <div
                  key={id}
                  className="opcion"
                  role="button"
                  tabIndex={0}
                  onClick={() => setVista(id)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setVista(id))}
                >
                  <div className="icono">
                    <Icon aria-hidden="true" />
                  </div>
                  <h2>{titulo}</h2>
                  <p>{texto}</p>
                  <span className="ver-mas">
                    Ver más <ArrowRight aria-hidden="true" />
                  </span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div id="contenido-capacitacion">{vista === 'evaluacion' ? renderEvaluacion() : renderSeccion(vista)}</div>
        )}
      </div>

      {renderModal()}
      {dialogoConfirmar}
    </div>
  );
}
