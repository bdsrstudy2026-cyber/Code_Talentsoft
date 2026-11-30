import React, { useState, useEffect, useRef } from 'react';
import './Salud.css';

const STORAGE_KEY = 'talentsoft_salud_ocupacional';

const MAPA_ROLES = {
  Empleado: 'empleados',
  Jefe: 'jefes',
  Entrevistador: 'entrevistadores',
  Administrador: 'empleados'
};

const OPCIONES_DESTINATARIOS = [
  { value: 'todos', label: 'Todos los empleados' },
  { value: 'empleados', label: 'Empleados' },
  { value: 'jefes', label: 'Jefes' },
  { value: 'entrevistadores', label: 'Entrevistadores' }
];

const DATOS_INICIALES = [
  {
    id: 1,
    asunto: 'Pausas activas durante la jornada',
    descripcion:
      'Realiza pausas activas durante la jornada laboral para disminuir la fatiga y favorecer el bienestar físico.',
    fecha: '2026-08-23',
    destinatarios: ['todos'],
    pdfName: 'Ejercicios_pausas_activas.pdf',
    pdfData: ''
  }
];

function obtenerSesionInicial() {
  const sesionActual =
    typeof window !== 'undefined' && typeof window.getCurrentUser === 'function'
      ? window.getCurrentUser()
      : null;

  return {
    rolUsuarioActual: sesionActual
      ? MAPA_ROLES[sesionActual.role] || 'empleados'
      : 'empleados',
    esAdministrador: sesionActual ? sesionActual.role === 'Administrador' : false
  };
}

function cargarMateriales() {
  try {
    const guardados = localStorage.getItem(STORAGE_KEY);
    if (guardados) {
      return JSON.parse(guardados);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DATOS_INICIALES));
    return [...DATOS_INICIALES];
  } catch (_) {
    return [...DATOS_INICIALES];
  }
}

function formatearFecha(value) {
  if (!value) return 'Sin fecha';
  return new Date(`${value}T00:00:00`).toLocaleDateString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

function normalizarDestinatarios(values) {
  if (values.includes('todos')) return ['todos'];
  return [...new Set(values)];
}

function destinatariosTexto(values = []) {
  const map = {
    todos: 'Todos los empleados',
    empleados: 'Empleados',
    jefes: 'Jefes',
    entrevistadores: 'Entrevistadores'
  };
  return values.map((v) => map[v] || v).join(', ');
}

function getTodayDateString() {
  return new Date().toISOString().slice(0, 10);
}

export default function Salud({ onBackToUser }) {
  const [{ rolUsuarioActual, esAdministrador }] = useState(() => obtenerSesionInicial());

  const [materiales, setMateriales] = useState(() => cargarMateriales());
  const [vistaActiva, setVistaActiva] = useState(() =>
    esAdministrador ? 'admin' : 'empleado'
  );
  const [materialDetalleId, setMaterialDetalleId] = useState(null);
  const [returnViewFromDetail, setReturnViewFromDetail] = useState('empleado');

  // Estado del desplegable de destinatarios en el formulario de admin
  const [panelDestinatariosAbierto, setPanelDestinatariosAbierto] = useState(false);

  // Estado del formulario de creación
  const [formState, setFormState] = useState(() => ({
    asunto: '',
    fecha: getTodayDateString(),
    descripcion: '',
    destinatarios: ['todos'],
    pdfFile: null
  }));

  const fileInputRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(materiales));
    } catch (error) {
      console.error('No se pudieron guardar los materiales:', error);
    }
  }, [materiales]);

  const esVisibleParaEmpleado = (material) => {
    const dest = material.destinatarios || [];
    return dest.includes('todos') || dest.includes(rolUsuarioActual);
  };

  const cambiarVista = (tipo) => {
    setMaterialDetalleId(null);
    setVistaActiva(tipo);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const abrirDetalle = (id, desdeAdmin = false) => {
    setMaterialDetalleId(id);
    setReturnViewFromDetail(desdeAdmin ? 'admin' : 'empleado');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleDestinatario = (value) => {
    setFormState((prev) => {
      const actual = prev.destinatarios;
      const yaMarcado = actual.includes(value);
      let siguiente;

      if (value === 'todos') {
        siguiente = yaMarcado ? [] : ['todos'];
      } else {
        const sinTodos = actual.filter((item) => item !== 'todos');
        if (yaMarcado) {
          siguiente = sinTodos.filter((item) => item !== value);
        } else {
          siguiente = [...sinTodos, value];
        }
      }

      return { ...prev, destinatarios: siguiente };
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setFormState((prev) => ({ ...prev, pdfFile: file }));
  };

  const handleResetForm = () => {
    setFormState({
      asunto: '',
      fecha: getTodayDateString(),
      descripcion: '',
      destinatarios: ['todos'],
      pdfFile: null
    });
    setPanelDestinatariosAbierto(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const { asunto, fecha, descripcion, destinatarios, pdfFile } = formState;

    if (!pdfFile || pdfFile.type !== 'application/pdf') {
      window.alert('Selecciona un archivo PDF.');
      return;
    }

    if (!destinatarios.length) {
      window.alert('Selecciona al menos un destinatario.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const nuevoMaterial = {
        id: Date.now(),
        asunto: asunto.trim(),
        descripcion: descripcion.trim(),
        fecha,
        destinatarios: normalizarDestinatarios(destinatarios),
        pdfName: pdfFile.name,
        pdfData: reader.result
      };

      setMateriales((prev) => [nuevoMaterial, ...prev]);
      handleResetForm();
      window.alert('Material publicado correctamente.');
    };

    reader.readAsDataURL(pdfFile);
  };

  const handleEliminarMaterial = (id) => {
    if (!window.confirm('¿Eliminar este material?')) return;
    setMateriales((prev) => prev.filter((item) => item.id !== id));
    if (materialDetalleId === id) {
      setMaterialDetalleId(null);
    }
  };

  const handleVerPdf = (material) => {
    if (!material?.pdfData) return;
    window.open(material.pdfData, '_blank', 'noopener');
  };

  const handleDescargarPdf = (material) => {
    if (!material?.pdfData) return;
    const enlace = document.createElement('a');
    enlace.href = material.pdfData;
    enlace.download = material.pdfName;
    enlace.click();
  };

  const materialesPropios = materiales.filter(esVisibleParaEmpleado);
  const materialDetalle =
    materialDetalleId !== null
      ? materiales.find((item) => item.id === materialDetalleId) || null
      : null;

  const resumenDestinatarios = formState.destinatarios.length
    ? destinatariosTexto(formState.destinatarios)
    : 'Seleccionar destinatarios';

  return (
    <div className="salud-page">
      <div className="salud-container">
        {/* Encabezado */}
        <div className="page-header">
          <div>
            <span className="page-kicker">USUARIO</span>
            <h1>
              <i className="bx bx-plus-medical"></i> Salud Ocupacional
            </h1>
            <p>Materiales, pausas activas y recomendaciones dirigidas al personal.</p>
          </div>
          <button
            type="button"
            className="admin-toggle"
            onClick={() => cambiarVista('admin')}
          >
            <i className="bx bx-shield-quarter"></i> Vista administrador
          </button>
        </div>

        <button
          type="button"
          className="back-btn"
          onClick={() => {
            if (onBackToUser) {
              onBackToUser();
            } else {
              window.location.href = '../usuario.html';
            }
          }}
        >
          <i className="bx bx-arrow-back"></i> Volver a Usuario
        </button>

        {/* Vista Detalle */}
        {materialDetalle ? (
          <section className="detail-section">
            <button
              type="button"
              className="back-link"
              onClick={() => cambiarVista(returnViewFromDetail)}
            >
              <i className="bx bx-arrow-back"></i> Volver a Salud Ocupacional
            </button>

            <div className="detail-card">
              <div className="detail-heading">
                <div className="detail-icon">
                  <i className="bx bx-plus-medical"></i>
                </div>
                <div>
                  <span className="detail-label">SALUD OCUPACIONAL</span>
                  <h2>{materialDetalle.asunto}</h2>
                </div>
              </div>

              <div className="detail-grid">
                <div className="info-box">
                  <span>Fecha</span>
                  <strong>{formatearFecha(materialDetalle.fecha)}</strong>
                </div>
                <div className="info-box">
                  <span>Dirigido a</span>
                  <strong>{destinatariosTexto(materialDetalle.destinatarios)}</strong>
                </div>
              </div>

              <div className="reason-box">
                <h3>Descripción</h3>
                <p>{materialDetalle.descripcion}</p>
              </div>

              <div className="pdf-box">
                <div className="pdf-icon">
                  <i className="bx bxs-file-pdf"></i>
                </div>
                <div>
                  <strong>{materialDetalle.pdfName}</strong>
                  <span>Documento PDF</span>
                </div>
                {materialDetalle.pdfData && (
                  <div className="detail-actions">
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={() => handleVerPdf(materialDetalle)}
                    >
                      <i className="bx bx-show"></i> Ver PDF
                    </button>
                    <button
                      type="button"
                      className="primary-btn"
                      onClick={() => handleDescargarPdf(materialDetalle)}
                    >
                      <i className="bx bx-download"></i> Descargar
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>
        ) : vistaActiva === 'empleado' ? (
          /* Vista Empleado / Trabajador */
          <section className="view-section">
            <div className="section-title">
              <div>
                <h2>Salud Ocupacional</h2>
                <p>Consulta los materiales dirigidos a ti o a todos los empleados.</p>
              </div>
              <span className="count-badge">
                {materialesPropios.length}{' '}
                {materialesPropios.length === 1 ? 'material' : 'materiales'}
              </span>
            </div>

            {materialesPropios.length === 0 ? (
              <div className="empty-state">
                <i className="bx bx-file"></i>
                <h3>No hay materiales disponibles</h3>
                <p>Cuando se publique un material dirigido a ti, aparecerá aquí.</p>
              </div>
            ) : (
              <div className="materials-list">
                {materialesPropios.map((material) => (
                  <article key={material.id} className="material-card">
                    <div className="card-icon">
                      <i className="bx bx-plus-medical"></i>
                    </div>
                    <div className="card-content">
                      <h3>{material.asunto}</h3>
                      <p>{material.descripcion}</p>
                      <small>
                        {formatearFecha(material.fecha)} · {material.pdfName}
                      </small>
                    </div>
                    <button
                      type="button"
                      className="view-btn"
                      onClick={() => abrirDetalle(material.id, false)}
                    >
                      Ver material <i className="bx bx-right-arrow-alt"></i>
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : (
          /* Vista Administrador */
          <section>
            <div className="admin-header">
              <div>
                <h2>Administrar salud ocupacional</h2>
                <p>Crea materiales y selecciona a quiénes estarán dirigidos.</p>
              </div>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => cambiarVista('empleado')}
              >
                <i className="bx bx-user"></i> Vista trabajador
              </button>
            </div>

            <div className="admin-grid">
              <section className="admin-card">
                <div className="admin-card-title">
                  <div className="mini-icon">
                    <i className="bx bx-plus"></i>
                  </div>
                  <div>
                    <h3>Crear material</h3>
                    <p>Publica ejercicios, pausas activas o recomendaciones.</p>
                  </div>
                </div>

                <form className="admin-form" onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label htmlFor="asunto">Asunto</label>
                    <input
                      type="text"
                      id="asunto"
                      maxLength="100"
                      required
                      placeholder="Ej. Pausas activas - Jornada laboral"
                      value={formState.asunto}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, asunto: e.target.value }))
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="fecha">Fecha</label>
                    <input
                      type="date"
                      id="fecha"
                      required
                      value={formState.fecha}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, fecha: e.target.value }))
                      }
                    />
                  </div>

                  <div className="form-group full-width">
                    <label htmlFor="descripcion">Descripción</label>
                    <textarea
                      id="descripcion"
                      rows="5"
                      maxLength="500"
                      required
                      placeholder="Describe brevemente el material o actividad..."
                      value={formState.descripcion}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          descripcion: e.target.value
                        }))
                      }
                    ></textarea>
                  </div>

                  <div className="form-group full-width">
                    <label>Destinatarios</label>
                    <div className="destinatarios-box">
                      <button
                        type="button"
                        className={`destinatarios-toggle${
                          panelDestinatariosAbierto ? ' open' : ''
                        }`}
                        aria-expanded={panelDestinatariosAbierto}
                        onClick={() =>
                          setPanelDestinatariosAbierto((prev) => !prev)
                        }
                      >
                        <span>
                          <i className="bx bx-group"></i>{' '}
                          <span>{resumenDestinatarios}</span>
                        </span>
                        <i className="bx bx-chevron-down destinatarios-chevron"></i>
                      </button>

                      {panelDestinatariosAbierto && (
                        <div className="destinatarios-panel">
                          {OPCIONES_DESTINATARIOS.map((op) => (
                            <label key={op.value} className="destinatario-option">
                              <input
                                type="checkbox"
                                name="destinatario"
                                value={op.value}
                                checked={formState.destinatarios.includes(op.value)}
                                onChange={() => handleToggleDestinatario(op.value)}
                              />
                              <span>{op.label}</span>
                            </label>
                          ))}
                        </div>
                      )}

                      <small>
                        Selecciona uno o varios destinatarios. La lista se puede plegar.
                      </small>
                    </div>
                  </div>

                  <div className="form-group full-width">
                    <label htmlFor="pdf">PDF con ejercicios o material</label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      id="pdf"
                      accept="application/pdf"
                      required
                      onChange={handleFileChange}
                    />
                    <small>
                      <i className="bx bxs-file-pdf"></i> Selecciona un archivo PDF.
                    </small>
                  </div>

                  <div className="form-actions full-width">
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={handleResetForm}
                    >
                      Limpiar
                    </button>
                    <button type="submit" className="primary-btn">
                      <i className="bx bx-send"></i> Publicar material
                    </button>
                  </div>
                </form>
              </section>

              <section className="admin-card admin-list-card">
                <div className="admin-card-title">
                  <div className="mini-icon">
                    <i className="bx bx-folder-open"></i>
                  </div>
                  <div>
                    <h3>Materiales publicados</h3>
                    <p>Consulta lo que ya fue publicado.</p>
                  </div>
                </div>

                {materiales.length === 0 ? (
                  <div className="empty-state">
                    <i className="bx bx-file"></i>
                    <h3>No hay materiales publicados</h3>
                    <p>Crea el primero desde el formulario.</p>
                  </div>
                ) : (
                  <div className="admin-list">
                    {materiales.map((material) => (
                      <article key={material.id} className="admin-item">
                        <div>
                          <h4>{material.asunto}</h4>
                          <p>
                            {formatearFecha(material.fecha)} ·{' '}
                            {destinatariosTexto(material.destinatarios)}
                          </p>
                          <small>{material.pdfName}</small>
                        </div>
                        <div className="admin-actions">
                          <span className="status published">Publicado</span>
                          <button
                            type="button"
                            className="secondary-btn"
                            onClick={() => abrirDetalle(material.id, true)}
                          >
                            Ver
                          </button>
                          <button
                            type="button"
                            className="secondary-btn"
                            onClick={() => handleEliminarMaterial(material.id)}
                          >
                            Eliminar
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}