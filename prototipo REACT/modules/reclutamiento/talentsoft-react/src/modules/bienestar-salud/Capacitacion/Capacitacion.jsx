import React, { useState, useEffect } from 'react';
import './Capacitacion.css';

const STORAGE_KEYS = {
  videos: 'capacitacionVideos',
  documentos: 'capacitacionDocumentos',
  envivo: 'capacitacionEnVivo',
  evaluacion: 'capacitacionEvaluaciones'
};

const OPCIONES_CAPACITACION = [
  {
    id: 'videos',
    iconoClass: 'bx-video',
    titulo: 'Videos',
    descripcion: 'Consulta los videos de capacitación disponibles.'
  },
  {
    id: 'documentos',
    iconoClass: 'bx-file',
    titulo: 'Documentos',
    descripcion: 'Accede a manuales y documentos de apoyo.'
  },
  {
    id: 'envivo',
    iconoClass: 'bx-broadcast',
    titulo: 'En Vivo',
    descripcion: 'Consulta y participa en las capacitaciones en vivo.'
  },
  {
    id: 'evaluacion',
    iconoClass: 'bx-edit-alt',
    titulo: 'Evaluación',
    descripcion: 'Realiza la evaluación de los contenidos aprendidos.'
  }
];

const SECCIONES = {
  videos: { icono: '🎥', nombre: 'Videos' },
  documentos: { icono: '📄', nombre: 'Documentos' },
  envivo: { icono: '🔴', nombre: 'En Vivo' }
};

const HOURS_12 = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
const MINUTES_60 = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

function loadItems(type) {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS[type]);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error('No se pudieron leer los datos guardados:', error);
    return [];
  }
}

function saveItems(type, items) {
  try {
    localStorage.setItem(STORAGE_KEYS[type], JSON.stringify(items));
  } catch (error) {
    console.error('No se pudieron guardar los datos:', error);
  }
}

function parseTime12(time = '') {
  const raw = String(time).trim();
  let m = raw.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (m) {
    return {
      hour: String(Number(m[1])).padStart(2, '0'),
      minute: m[2],
      ampm: m[3].toUpperCase()
    };
  }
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

function getYouTubeThumbnail(url) {
  try {
    const parsed = new URL(url);
    let id = '';

    if (parsed.hostname.includes('youtu.be')) {
      id = parsed.pathname.replace('/', '').split('/')[0];
    } else if (parsed.hostname.includes('youtube.com')) {
      id = parsed.searchParams.get('v') || '';
      if (!id && parsed.pathname.includes('/shorts/')) {
        id = parsed.pathname.split('/shorts/')[1].split('/')[0];
      }
      if (!id && parsed.pathname.includes('/embed/')) {
        id = parsed.pathname.split('/embed/')[1].split('/')[0];
      }
    }

    return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
  } catch {
    return null;
  }
}

function formatearFecha(iso) {
  const fecha = new Date(iso);
  return fecha.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
}

export default function Capacitacion({ onBackToUser }) {
  const [seccionActiva, setSeccionActiva] = useState(null); // null | 'videos' | 'documentos' | 'envivo' | 'evaluacion'

  const [datosPorTipo, setDatosPorTipo] = useState(() => ({
    videos: loadItems('videos'),
    documentos: loadItems('documentos'),
    envivo: loadItems('envivo'),
    evaluacion: loadItems('evaluacion')
  }));

  // Estado del modal de crear / editar
  const [modalState, setModalState] = useState({
    isOpen: false,
    type: null,
    editingId: null,
    titulo: '',
    descripcion: '',
    fecha: '',
    hour: '',
    minute: '',
    ampm: '',
    enlace: ''
  });

  // Persistir cada categoría en localStorage cuando cambie
  useEffect(() => {
    saveItems('videos', datosPorTipo.videos);
  }, [datosPorTipo.videos]);

  useEffect(() => {
    saveItems('documentos', datosPorTipo.documentos);
  }, [datosPorTipo.documentos]);

  useEffect(() => {
    saveItems('envivo', datosPorTipo.envivo);
  }, [datosPorTipo.envivo]);

  useEffect(() => {
    saveItems('evaluacion', datosPorTipo.evaluacion);
  }, [datosPorTipo.evaluacion]);

  // Cerrar modal con Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && modalState.isOpen) {
        closeModalContent();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [modalState.isOpen]);

  const openContentModal = (type, item = null) => {
    const parsedTime = item?.hora ? parseTime12(item.hora) : { hour: '', minute: '', ampm: '' };
    setModalState({
      isOpen: true,
      type,
      editingId: item ? item.id : null,
      titulo: item?.titulo || '',
      descripcion: item?.descripcion || '',
      fecha: item?.fecha || '',
      hour: parsedTime.hour,
      minute: parsedTime.minute,
      ampm: parsedTime.ampm,
      enlace: item?.enlace || ''
    });
  };

  const closeModalContent = () => {
    setModalState((prev) => ({
      ...prev,
      isOpen: false,
      type: null,
      editingId: null
    }));
  };

  const handleModalFieldChange = (e) => {
    const { name, value } = e.target;
    setModalState((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitModal = (e) => {
    e.preventDefault();
    const { type, editingId, titulo, descripcion, fecha, hour, minute, ampm, enlace } = modalState;
    if (!type) return;

    const currentList = datosPorTipo[type] || [];
    const existingIndex = editingId ? currentList.findIndex((i) => i.id === editingId) : -1;

    let updatedList;
    if (type === 'evaluacion') {
      const nuevaEvaluacion = {
        id: editingId || Date.now().toString(),
        enlace: enlace.trim(),
        fecha: existingIndex >= 0 ? currentList[existingIndex].fecha : new Date().toISOString()
      };

      if (existingIndex >= 0) {
        updatedList = currentList.map((item, idx) => (idx === existingIndex ? nuevaEvaluacion : item));
      } else {
        updatedList = [...currentList, nuevaEvaluacion];
      }
    } else {
      const nuevoItem = {
        id: editingId || Date.now().toString(),
        titulo: titulo.trim(),
        descripcion: descripcion.trim(),
        enlace: enlace.trim()
      };

      if (type === 'envivo') {
        nuevoItem.fecha = fecha;
        nuevoItem.hora = hour && minute && ampm ? `${hour}:${minute} ${ampm}` : '';
      }

      if (existingIndex >= 0) {
        updatedList = currentList.map((item, idx) => (idx === existingIndex ? nuevoItem : item));
      } else {
        updatedList = [...currentList, nuevoItem];
      }
    }

    setDatosPorTipo((prev) => ({
      ...prev,
      [type]: updatedList
    }));
    closeModalContent();
  };

  const handleEliminarContenido = (type, id) => {
    const list = datosPorTipo[type] || [];
    const target = list.find((item) => item.id === id);
    if (!target) return;

    const nombre = target.titulo || 'esta evaluación';
    if (
      !window.confirm(
        `¿Seguro que deseas eliminar "${nombre}"?\n\nEsta acción no se puede deshacer.`
      )
    ) {
      return;
    }

    setDatosPorTipo((prev) => ({
      ...prev,
      [type]: (prev[type] || []).filter((item) => item.id !== id)
    }));
  };

  const getModalTitle = () => {
    const { type, editingId } = modalState;
    const baseTitles = {
      videos: editingId ? 'Editar video' : 'Agregar video',
      documentos: editingId ? 'Editar documento' : 'Agregar documento',
      envivo: editingId ? 'Editar sesión en vivo' : 'Agregar sesión en vivo',
      evaluacion: editingId ? 'Editar evaluación' : 'Publicar nueva evaluación'
    };
    return baseTitles[type] || 'Agregar contenido';
  };

  const renderActionButtons = (type, item) => (
    <div className="contenido-actions">
      <button
        className="btn-editar"
        type="button"
        onClick={() => openContentModal(type, item)}
      >
        <i className="bx bx-edit"></i> Editar
      </button>
      <button
        className="btn-eliminar"
        type="button"
        onClick={() => handleEliminarContenido(type, item.id)}
      >
        <i className="bx bx-trash"></i> Eliminar
      </button>
    </div>
  );

  const renderSeccionContenido = (type) => {
    const info = SECCIONES[type];
    const items = (datosPorTipo[type] || []).slice().reverse(); // lo más reciente primero

    return (
      <div id="contenido-capacitacion">
        <button className="volver" type="button" onClick={() => setSeccionActiva(null)}>
          ← Volver
        </button>

        <div className="contenido-header">
          <h2>
            {info.icono} {info.nombre}
          </h2>
          <button
            className="btn-agregar"
            type="button"
            onClick={() => openContentModal(type)}
          >
            + Agregar
          </button>
        </div>

        {items.length === 0 ? (
          <p className="sin-contenido">Aún no hay contenido agregado.</p>
        ) : (
          <div className="lista-contenido">
            {items.map((item) => {
              const thumbnail =
                type === 'videos' || type === 'envivo'
                  ? getYouTubeThumbnail(item.enlace)
                  : null;

              return (
                <div key={item.id} className="contenido-item">
                  {thumbnail ? (
                    <a
                      href={item.enlace}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="video-thumbnail"
                    >
                      <img
                        src={thumbnail}
                        alt={`Miniatura de ${item.titulo}`}
                        loading="lazy"
                      />
                      <span className="play-overlay">
                        <i className="bx bx-play"></i>
                      </span>
                      {type === 'envivo' && <span className="live-badge">EN VIVO</span>}
                    </a>
                  ) : type === 'videos' || type === 'envivo' ? (
                    <div className="video-thumbnail video-placeholder">
                      <i
                        className={`bx ${type === 'envivo' ? 'bx-broadcast' : 'bx-video'}`}
                      ></i>
                      {type === 'envivo' && <span className="live-badge">EN VIVO</span>}
                    </div>
                  ) : null}

                  <div className="contenido-item-body">
                    <h3>{item.titulo}</h3>
                    {item.descripcion && <p>{item.descripcion}</p>}
                    {type === 'envivo' && item.fecha && (
                      <p className="meta">
                        📅 {item.fecha}
                        {item.hora ? ` · ${formatTime12(item.hora)}` : ''}
                      </p>
                    )}
                    <a
                      href={item.enlace}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="enlace-item"
                    >
                      Abrir enlace →
                    </a>
                    {renderActionButtons(type, item)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderEvaluacionVista = () => {
    const evaluaciones = (datosPorTipo.evaluacion || [])
      .slice()
      .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    const actual = evaluaciones[0];
    const anteriores = evaluaciones.slice(1);

    return (
      <div id="contenido-capacitacion">
        <button className="volver" type="button" onClick={() => setSeccionActiva(null)}>
          ← Volver
        </button>

        <div className="contenido-header">
          <h2>📝 Evaluación</h2>
          <button
            className="btn-agregar"
            type="button"
            onClick={() => openContentModal('evaluacion')}
          >
            + Nueva evaluación
          </button>
        </div>

        {actual ? (
          <div className="evaluacion-actual">
            <span className="etiqueta-actual">Evaluación actual</span>
            <p className="meta">Publicada el {formatearFecha(actual.fecha)}</p>
            <a
              href={actual.enlace}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ir-evaluacion"
            >
              Ir a la evaluación →
            </a>
            {renderActionButtons('evaluacion', actual)}
          </div>
        ) : (
          <p className="sin-contenido">Aún no se ha publicado ninguna evaluación.</p>
        )}

        {anteriores.length > 0 && (
          <>
            <h3 className="subtitulo-historial">Evaluaciones anteriores</h3>
            <div className="lista-contenido">
              {anteriores.map((ev) => (
                <div key={ev.id} className="contenido-item">
                  <div className="contenido-item-body">
                    <p className="meta">Publicada el {formatearFecha(ev.fecha)}</p>
                    <a
                      href={ev.enlace}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="enlace-item"
                    >
                      Abrir enlace →
                    </a>
                    {renderActionButtons('evaluacion', ev)}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  const esEvaluacionModal = modalState.type === 'evaluacion';
  const esEnVivoModal = modalState.type === 'envivo';

  return (
    <div className="capacitacion-container">
      {!seccionActiva ? (
        <>
          <div className="page-header">
            <div className="page-header-top">
              <div>
                <h1>Capacitación</h1>
                <p className="descripcion">
                  Accede a los recursos disponibles para tu capacitación.
                </p>
              </div>
              <button
                type="button"
                className="btn-back-user"
                onClick={() => {
                  if (onBackToUser) {
                    onBackToUser();
                  } else {
                    window.location.href = '../usuario.html';
                  }
                }}
              >
                <i className="bx bx-arrow-back"></i> Regresar a Usuario
              </button>
            </div>
          </div>

          <div className="opciones">
            {OPCIONES_CAPACITACION.map((op) => (
              <div
                key={op.id}
                id={op.id}
                className="opcion"
                onClick={() => setSeccionActiva(op.id)}
              >
                <div className="icono">
                  <i className={`bx ${op.iconoClass}`}></i>
                </div>
                <h2>{op.titulo}</h2>
                <p>{op.descripcion}</p>
                <span className="ver-mas">
                  Ver más <i className="bx bx-right-arrow-alt"></i>
                </span>
              </div>
            ))}
          </div>
        </>
      ) : seccionActiva === 'evaluacion' ? (
        renderEvaluacionVista()
      ) : (
        renderSeccionContenido(seccionActiva)
      )}

      {/* Modal genérico para crear / editar */}
      {modalState.isOpen && (
        <div
          className="modal-overlay active"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModalContent();
          }}
        >
          <div className="event-modal">
            <div className="modal-header">
              <h2>{getModalTitle()}</h2>
              <button
                type="button"
                className="modal-close"
                onClick={closeModalContent}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmitModal}>
              {!esEvaluacionModal && (
                <div className="form-group">
                  <label htmlFor="content-titulo">Título</label>
                  <input
                    type="text"
                    id="content-titulo"
                    name="titulo"
                    placeholder="Ej: Introducción al sistema"
                    value={modalState.titulo}
                    onChange={handleModalFieldChange}
                    autoFocus
                    required
                  />
                </div>
              )}

              {!esEvaluacionModal && (
                <div className="form-group">
                  <label htmlFor="content-descripcion">Descripción</label>
                  <textarea
                    id="content-descripcion"
                    name="descripcion"
                    placeholder="Breve descripción del contenido..."
                    value={modalState.descripcion}
                    onChange={handleModalFieldChange}
                  ></textarea>
                </div>
              )}

              {esEnVivoModal && (
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="content-fecha">Fecha</label>
                    <input
                      type="date"
                      id="content-fecha"
                      name="fecha"
                      value={modalState.fecha}
                      onChange={handleModalFieldChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Hora</label>
                    <div className="time-selects">
                      <select
                        name="hour"
                        aria-label="Hora"
                        value={modalState.hour}
                        onChange={handleModalFieldChange}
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
                        value={modalState.minute}
                        onChange={handleModalFieldChange}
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
                        value={modalState.ampm}
                        onChange={handleModalFieldChange}
                        required
                      >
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
                  {esEvaluacionModal ? 'Enlace del formulario (Google Forms)' : 'Enlace'}
                </label>
                <input
                  type="url"
                  id="content-enlace"
                  name="enlace"
                  placeholder={
                    esEvaluacionModal ? 'https://forms.google.com/...' : 'https://...'
                  }
                  value={modalState.enlace}
                  onChange={handleModalFieldChange}
                  autoFocus={esEvaluacionModal}
                  required
                />
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={closeModalContent}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-save">
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}