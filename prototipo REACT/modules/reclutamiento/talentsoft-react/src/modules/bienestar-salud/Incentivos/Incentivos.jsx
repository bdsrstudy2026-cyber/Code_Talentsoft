import React, { useState, useEffect, useRef } from 'react';
import './Incentivos.css';

const STORAGE_KEY = 'talentsoft_incentivos';

const DATOS_INICIALES = [
  {
    id: 1,
    trabajador: 'Laura Martínez',
    cargo: 'Administradora',
    titulo: 'Reconocimiento por desempeño',
    motivo: 'Excelente desempeño y compromiso durante el mes de agosto.',
    fecha: '2026-08-22',
    asignadoPor: 'Administración',
    estado: 'pendiente',
    respuesta: '',
    firma: '',
    fechaConfirmacion: ''
  },
  {
    id: 2,
    trabajador: 'Laura Martínez',
    cargo: 'Administradora',
    titulo: 'Cumplimiento de objetivos',
    motivo: 'Reconocimiento por el cumplimiento de los objetivos asignados.',
    fecha: '2026-08-10',
    asignadoPor: 'Administración',
    estado: 'confirmado',
    respuesta: 'Agradezco el reconocimiento y la confianza depositada en mi trabajo.',
    firma: '',
    fechaConfirmacion: '2026-08-10'
  }
];

const TRABAJADORES_OPCIONES = [
  { nombre: 'Laura Martínez', cargo: 'Administradora' },
  { nombre: 'Carlos Gómez', cargo: 'Empleado' },
  { nombre: 'Ana Rodríguez', cargo: 'Jefe' },
  { nombre: 'Diego Torres', cargo: 'Entrevistador' }
];

const CARGOS_OPCIONES = ['Empleado', 'Jefe', 'Entrevistador', 'Administrador'];

function obtenerSesionInicial() {
  const sesionActual =
    typeof window !== 'undefined' && typeof window.getCurrentUser === 'function'
      ? window.getCurrentUser()
      : null;

  const usuarioActual = sesionActual ? sesionActual.name : 'Laura Martínez';
  const esAdministrador = sesionActual ? sesionActual.role === 'Administrador' : true;

  let vistaInicial = 'empleado';
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('vista') === 'admin' || esAdministrador) {
      vistaInicial = 'admin';
    }
  }

  return { usuarioActual, esAdministrador, vistaInicial };
}

function cargarIncentivos() {
  try {
    const guardados = localStorage.getItem(STORAGE_KEY);
    if (guardados) {
      return JSON.parse(guardados);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DATOS_INICIALES));
    return [...DATOS_INICIALES];
  } catch (error) {
    console.warn('No se pudieron leer los incentivos guardados.', error);
    return [...DATOS_INICIALES];
  }
}

function formatearFecha(fecha) {
  if (!fecha) return '';
  const partes = fecha.split('-');
  if (partes.length !== 3) return fecha;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function getTodayDateString() {
  return new Date().toISOString().slice(0, 10);
}

export default function Incentivos({ onBackToUser }) {
  const [{ usuarioActual, vistaInicial }] = useState(() => obtenerSesionInicial());

  const [incentivos, setIncentivos] = useState(() => cargarIncentivos());
  const [vistaActiva, setVistaActiva] = useState(vistaInicial); // 'empleado' | 'admin'
  const [detalleEmpleadoId, setDetalleEmpleadoId] = useState(null);
  const [detalleAdminId, setDetalleAdminId] = useState(null);

  // Formulario de confirmación del trabajador
  const [confirmForm, setConfirmForm] = useState({
    respuesta: '',
    cargo: '',
    firmaPreview: '',
    firmaFile: null
  });
  const firmaInputRef = useRef(null);

  // Formulario de creación del administrador
  const [crearForm, setCrearForm] = useState(() => ({
    trabajador: '',
    cargo: '',
    fecha: getTodayDateString(),
    titulo: '',
    motivo: ''
  }));

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(incentivos));
    } catch (error) {
      console.warn('No se pudieron guardar los incentivos.', error);
    }
  }, [incentivos]);

  const abrirDetalleEmpleado = (id) => {
    const inc = incentivos.find(
      (item) => item.id === id && item.trabajador === usuarioActual
    );
    if (!inc) return;

    setDetalleEmpleadoId(id);
    setConfirmForm({
      respuesta: inc.respuesta || '',
      cargo: inc.cargo || '',
      firmaPreview: inc.firma || '',
      firmaFile: null
    });
    if (firmaInputRef.current) {
      firmaInputRef.current.value = '';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const volverListaEmpleado = () => {
    setDetalleEmpleadoId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFirmaChange = (e) => {
    const archivo = e.target.files?.[0] || null;

    if (!archivo) {
      const actual = incentivos.find((item) => item.id === detalleEmpleadoId);
      setConfirmForm((prev) => ({
        ...prev,
        firmaFile: null,
        firmaPreview: actual?.firma || ''
      }));
      return;
    }

    if (!archivo.type.startsWith('image/')) {
      window.alert('Selecciona una imagen para la firma.');
      if (firmaInputRef.current) firmaInputRef.current.value = '';
      return;
    }

    const lector = new FileReader();
    lector.onload = (evento) => {
      setConfirmForm((prev) => ({
        ...prev,
        firmaFile: archivo,
        firmaPreview: evento.target?.result || ''
      }));
    };
    lector.readAsDataURL(archivo);
  };

  const handleConfirmarSubmit = (e) => {
    e.preventDefault();
    if (!detalleEmpleadoId) return;

    const respuestaTrim = confirmForm.respuesta.trim();
    const cargoSel = confirmForm.cargo;

    if (!respuestaTrim) {
      window.alert('Escribe una respuesta antes de confirmar el incentivo.');
      return;
    }

    if (!cargoSel) {
      window.alert('Selecciona tu cargo antes de confirmar el incentivo.');
      return;
    }

    const guardarConfirmacion = (firmaData) => {
      const fechaHoy = getTodayDateString();
      setIncentivos((prev) =>
        prev.map((item) => {
          if (item.id !== detalleEmpleadoId) return item;
          return {
            ...item,
            respuesta: respuestaTrim,
            cargo: cargoSel,
            firma: firmaData || item.firma || '',
            estado: 'confirmado',
            fechaConfirmacion: fechaHoy
          };
        })
      );
      window.alert('El incentivo fue confirmado correctamente.');
    };

    if (confirmForm.firmaFile) {
      const lector = new FileReader();
      lector.onload = (evento) => guardarConfirmacion(evento.target?.result || '');
      lector.readAsDataURL(confirmForm.firmaFile);
    } else {
      guardarConfirmacion(confirmForm.firmaPreview || '');
    }
  };

  const handleTrabajadorChange = (e) => {
    const nombre = e.target.value;
    const encontrada = TRABAJADORES_OPCIONES.find((t) => t.nombre === nombre);
    setCrearForm((prev) => ({
      ...prev,
      trabajador: nombre,
      cargo: encontrada ? encontrada.cargo : prev.cargo
    }));
  };

  const handleCrearSubmit = (e) => {
    e.preventDefault();

    const { trabajador, cargo, fecha, titulo, motivo } = crearForm;
    const tituloTrim = titulo.trim();
    const motivoTrim = motivo.trim();

    if (!trabajador || !cargo || !fecha || !tituloTrim || !motivoTrim) {
      window.alert('Completa todos los campos del incentivo.');
      return;
    }

    const nuevo = {
      id: Date.now(),
      trabajador,
      cargo,
      titulo: tituloTrim,
      motivo: motivoTrim,
      fecha,
      asignadoPor: 'Administración',
      estado: 'pendiente',
      respuesta: '',
      firma: '',
      fechaConfirmacion: ''
    };

    setIncentivos((prev) => [nuevo, ...prev]);
    setCrearForm({
      trabajador: '',
      cargo: '',
      fecha: getTodayDateString(),
      titulo: '',
      motivo: ''
    });
    window.alert(`Incentivo creado para ${trabajador}.`);
  };

  const cambiarVista = (nuevaVista) => {
    setVistaActiva(nuevaVista);
    setDetalleEmpleadoId(null);
    setDetalleAdminId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const incentivosPropios = incentivos.filter(
    (item) => item.trabajador === usuarioActual
  );
  const incentivoEmpleadoActual =
    detalleEmpleadoId !== null
      ? incentivos.find((item) => item.id === detalleEmpleadoId) || null
      : null;
  const incentivoAdminActual =
    detalleAdminId !== null
      ? incentivos.find((item) => item.id === detalleAdminId) || null
      : null;

  return (
    <div className="inc-page">
      <div className="page-header">
        <div>
          <span className="page-kicker">USUARIO</span>
          <h1>Incentivos</h1>
          <p>
            Gestiona los reconocimientos asignados y deja constancia de su confirmación.
          </p>
        </div>

        {vistaActiva === 'empleado' && (
          <button
            type="button"
            className="admin-toggle"
            onClick={() => cambiarVista('admin')}
          >
            <i className="bx bx-shield-quarter"></i> Vista administrador
          </button>
        )}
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

      {vistaActiva === 'empleado' ? (
        <section id="vista-empleado">
          {incentivoEmpleadoActual ? (
            <section id="detalle-incentivo" className="detail-section">
              <button
                type="button"
                className="back-link"
                onClick={volverListaEmpleado}
              >
                <i className="bx bx-arrow-back"></i> Volver a mis incentivos
              </button>

              <div className="detail-card">
                <div className="detail-heading">
                  <div className="detail-icon">
                    <i className="bx bx-gift"></i>
                  </div>
                  <div>
                    <span className="detail-label">INCENTIVO</span>
                    <h2>{incentivoEmpleadoActual.titulo}</h2>
                  </div>
                  <span
                    className={`status ${
                      incentivoEmpleadoActual.estado === 'confirmado'
                        ? 'confirmed'
                        : 'pending'
                    }`}
                  >
                    {incentivoEmpleadoActual.estado === 'confirmado'
                      ? 'Confirmado'
                      : 'Pendiente'}
                  </span>
                </div>

                <div className="detail-grid">
                  <div className="info-box">
                    <span>Trabajador</span>
                    <strong>{incentivoEmpleadoActual.trabajador}</strong>
                  </div>
                  <div className="info-box">
                    <span>Cargo</span>
                    <strong>{incentivoEmpleadoActual.cargo}</strong>
                  </div>
                  <div className="info-box">
                    <span>Fecha</span>
                    <strong>{formatearFecha(incentivoEmpleadoActual.fecha)}</strong>
                  </div>
                  <div className="info-box">
                    <span>Asignado por</span>
                    <strong>{incentivoEmpleadoActual.asignadoPor}</strong>
                  </div>
                </div>

                <div className="reason-box">
                  <h3>Motivo del incentivo</h3>
                  <p>{incentivoEmpleadoActual.motivo}</p>
                </div>

                {incentivoEmpleadoActual.estado === 'confirmado' ? (
                  <div className="confirmation-result">
                    <div className="result-icon">
                      <i className="bx bx-check"></i>
                    </div>
                    <div>
                      <h3>Incentivo confirmado</h3>
                      <p>
                        Tu respuesta fue registrada
                        {incentivoEmpleadoActual.fechaConfirmacion
                          ? ` el ${formatearFecha(
                              incentivoEmpleadoActual.fechaConfirmacion
                            )}`
                          : ''}
                        .
                      </p>
                    </div>
                  </div>
                ) : (
                  <form
                    className="confirmation-form"
                    onSubmit={handleConfirmarSubmit}
                  >
                    <div className="form-heading">
                      <h3>Respuesta del trabajador</h3>
                      <p>
                        Puedes escribir un mensaje y adjuntar tu firma para dejar
                        constancia de la confirmación.
                      </p>
                    </div>

                    <label htmlFor="respuesta">Mensaje</label>
                    <textarea
                      id="respuesta"
                      rows="5"
                      placeholder="Escribe una respuesta al administrador..."
                      value={confirmForm.respuesta}
                      onChange={(e) =>
                        setConfirmForm((prev) => ({
                          ...prev,
                          respuesta: e.target.value
                        }))
                      }
                    ></textarea>

                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="firma">Firma</label>
                        <input
                          ref={firmaInputRef}
                          type="file"
                          id="firma"
                          accept="image/png,image/jpeg,image/jpg"
                          onChange={handleFirmaChange}
                        />
                        <small>Sube una imagen de tu firma.</small>
                        {confirmForm.firmaPreview && (
                          <div className="firma-preview">
                            <img
                              src={confirmForm.firmaPreview}
                              alt="Vista previa de la firma"
                            />
                          </div>
                        )}
                      </div>

                      <div className="form-group">
                        <label htmlFor="cargo">Cargo</label>
                        <select
                          id="cargo"
                          value={confirmForm.cargo}
                          onChange={(e) =>
                            setConfirmForm((prev) => ({
                              ...prev,
                              cargo: e.target.value
                            }))
                          }
                        >
                          <option value="">Selecciona tu cargo</option>
                          {CARGOS_OPCIONES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <button type="submit" className="confirm-btn">
                      <i className="bx bx-check-circle"></i> Confirmar incentivo
                    </button>
                  </form>
                )}
              </div>
            </section>
          ) : (
            <section className="incentivos-section">
              <div className="section-title">
                <div>
                  <h2>Mis incentivos</h2>
                  <p>Solo aparecen los incentivos dirigidos al usuario actual.</p>
                </div>
                <span className="count-badge">
                  {incentivosPropios.length}{' '}
                  {incentivosPropios.length === 1 ? 'incentivo' : 'incentivos'}
                </span>
              </div>

              {incentivosPropios.length === 0 ? (
                <div className="empty-state">
                  <i className="bx bx-gift"></i>
                  <h3>No tienes incentivos asignados</h3>
                  <p>Cuando administración te asigne uno, aparecerá aquí.</p>
                </div>
              ) : (
                <div className="incentivos-list">
                  {incentivosPropios.map((item) => (
                    <article
                      key={item.id}
                      className={`incentivo-card ${item.estado}`}
                    >
                      <div className="card-icon">
                        <i
                          className={`bx ${
                            item.estado === 'confirmado' ? 'bx-award' : 'bx-gift'
                          }`}
                        ></i>
                      </div>
                      <div className="card-content">
                        <div className="card-top">
                          <h3>{item.titulo}</h3>
                          <span
                            className={`status ${
                              item.estado === 'confirmado'
                                ? 'confirmed'
                                : 'pending'
                            }`}
                          >
                            {item.estado === 'confirmado'
                              ? 'Confirmado'
                              : 'Pendiente'}
                          </span>
                        </div>
                        <p>{item.motivo}</p>
                        <small>
                          {formatearFecha(item.fecha)} · {item.asignadoPor}
                        </small>
                      </div>
                      <button
                        type="button"
                        className="view-btn"
                        onClick={() => abrirDetalleEmpleado(item.id)}
                      >
                        Ver incentivo <i className="bx bx-right-arrow-alt"></i>
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}
        </section>
      ) : (
        /* ===================== VISTA ADMINISTRADOR ===================== */
        <section id="vista-admin">
          <div className="admin-header">
            <div>
              <h2>Administrar incentivos</h2>
              <p>
                Crea incentivos para un trabajador específico y consulta sus
                respuestas.
              </p>
            </div>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => cambiarVista('empleado')}
            >
              <i className="bx bx-user"></i> Vista trabajador
            </button>
          </div>

          {incentivoAdminActual ? (
            <section className="admin-response">
              <button
                type="button"
                className="back-link"
                onClick={() => {
                  setDetalleAdminId(null);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <i className="bx bx-arrow-back"></i> Volver a incentivos enviados
              </button>

              <div className="detail-card">
                <div className="detail-heading">
                  <div className="detail-icon">
                    <i className="bx bx-message-check"></i>
                  </div>
                  <div>
                    <span className="detail-label">RESPUESTA DEL TRABAJADOR</span>
                    <h2>{incentivoAdminActual.titulo}</h2>
                  </div>
                  <span
                    className={`status ${
                      incentivoAdminActual.estado === 'confirmado'
                        ? 'confirmed'
                        : 'pending'
                    }`}
                  >
                    {incentivoAdminActual.estado === 'confirmado'
                      ? 'Confirmado'
                      : 'Pendiente'}
                  </span>
                </div>

                <div className="detail-grid">
                  <div className="info-box">
                    <span>Trabajador</span>
                    <strong>{incentivoAdminActual.trabajador}</strong>
                  </div>
                  <div className="info-box">
                    <span>Cargo</span>
                    <strong>{incentivoAdminActual.cargo}</strong>
                  </div>
                  <div className="info-box">
                    <span>Fecha</span>
                    <strong>{formatearFecha(incentivoAdminActual.fecha)}</strong>
                  </div>
                  <div className="info-box">
                    <span>Estado</span>
                    <strong>
                      {incentivoAdminActual.estado === 'confirmado'
                        ? 'Confirmado'
                        : 'Pendiente'}
                    </strong>
                  </div>
                </div>

                <div className="reason-box">
                  <h3>Motivo</h3>
                  <p>{incentivoAdminActual.motivo}</p>
                </div>

                <div className="admin-answer-box">
                  <h3>Respuesta del trabajador</h3>
                  <p>
                    {incentivoAdminActual.respuesta ||
                      'El trabajador todavía no ha confirmado este incentivo.'}
                  </p>
                </div>

                <div className="signature-box">
                  <h3>Firma</h3>
                  <div className="signature-display">
                    {incentivoAdminActual.firma ? (
                      <img
                        src={incentivoAdminActual.firma}
                        alt="Firma del trabajador"
                      />
                    ) : (
                      <span>No se ha adjuntado una firma.</span>
                    )}
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <div className="admin-grid">
              <section className="admin-card">
                <div className="admin-card-title">
                  <div className="mini-icon">
                    <i className="bx bx-plus"></i>
                  </div>
                  <div>
                    <h3>Crear incentivo</h3>
                    <p>Elige exactamente a quién se le asignará.</p>
                  </div>
                </div>

                <form className="admin-form" onSubmit={handleCrearSubmit}>
                  <div className="form-group">
                    <label htmlFor="crear-trabajador">Trabajador</label>
                    <select
                      id="crear-trabajador"
                      value={crearForm.trabajador}
                      onChange={handleTrabajadorChange}
                      required
                    >
                      <option value="">Selecciona un trabajador</option>
                      {TRABAJADORES_OPCIONES.map((t) => (
                        <option key={t.nombre} value={t.nombre}>
                          {t.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="crear-cargo">Cargo</label>
                      <select
                        id="crear-cargo"
                        value={crearForm.cargo}
                        onChange={(e) =>
                          setCrearForm((prev) => ({
                            ...prev,
                            cargo: e.target.value
                          }))
                        }
                        required
                      >
                        <option value="">Selecciona un cargo</option>
                        {CARGOS_OPCIONES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="crear-fecha">Fecha</label>
                      <input
                        type="date"
                        id="crear-fecha"
                        value={crearForm.fecha}
                        onChange={(e) =>
                          setCrearForm((prev) => ({
                            ...prev,
                            fecha: e.target.value
                          }))
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="crear-titulo">Título del incentivo</label>
                    <input
                      type="text"
                      id="crear-titulo"
                      placeholder="Ej. Reconocimiento por desempeño"
                      value={crearForm.titulo}
                      onChange={(e) =>
                        setCrearForm((prev) => ({
                          ...prev,
                          titulo: e.target.value
                        }))
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="crear-motivo">Motivo</label>
                    <textarea
                      id="crear-motivo"
                      rows="4"
                      placeholder="Explica por qué se asigna el incentivo..."
                      value={crearForm.motivo}
                      onChange={(e) =>
                        setCrearForm((prev) => ({
                          ...prev,
                          motivo: e.target.value
                        }))
                      }
                      required
                    ></textarea>
                  </div>

                  <button type="submit" className="confirm-btn">
                    <i className="bx bx-plus-circle"></i> Crear incentivo
                  </button>
                </form>
              </section>

              <section className="admin-card admin-list-card">
                <div className="admin-card-title">
                  <div className="mini-icon">
                    <i className="bx bx-list-check"></i>
                  </div>
                  <div>
                    <h3>Incentivos enviados</h3>
                    <p>Consulta el estado y las respuestas de cada trabajador.</p>
                  </div>
                </div>

                {incentivos.length === 0 ? (
                  <div className="empty-state compact">
                    <i className="bx bx-gift"></i>
                    <h3>No hay incentivos</h3>
                    <p>Crea el primero desde el formulario.</p>
                  </div>
                ) : (
                  <div className="admin-incentivos-list">
                    {incentivos.map((item) => (
                      <article key={item.id} className="admin-incentivo-item">
                        <div className="admin-item-main">
                          <div className="admin-item-icon">
                            <i
                              className={`bx ${
                                item.estado === 'confirmado'
                                  ? 'bx-check-circle'
                                  : 'bx-time-five'
                              }`}
                            ></i>
                          </div>
                          <div>
                            <h4>{item.titulo}</h4>
                            <p>
                              <strong>{item.trabajador}</strong> · {item.cargo}
                            </p>
                            <small>{formatearFecha(item.fecha)}</small>
                          </div>
                        </div>

                        <div className="admin-item-actions">
                          <span
                            className={`status ${
                              item.estado === 'confirmado'
                                ? 'confirmed'
                                : 'pending'
                            }`}
                          >
                            {item.estado === 'confirmado'
                              ? 'Confirmado'
                              : 'Pendiente'}
                          </span>
                          <button
                            type="button"
                            className="view-btn"
                            onClick={() => {
                              setDetalleAdminId(item.id);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                          >
                            {item.estado === 'confirmado'
                              ? 'Ver respuesta'
                              : 'Ver incentivo'}{' '}
                            <i className="bx bx-right-arrow-alt"></i>
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </section>
      )}
    </div>
  );
}