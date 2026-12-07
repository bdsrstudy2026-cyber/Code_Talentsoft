/* =========================================================
   Incentivos — VISTA ADMINISTRATIVA

   [ROL: Solo Admin] Crear / editar / eliminar incentivos y consultar
   las respuestas de los trabajadores. Incentivos.jsx solo monta este
   componente si el usuario es Administrador; además, los handlers que
   recibe por props vuelven a validar el rol.
   ========================================================= */
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Gift,
  ListChecks,
  MessageSquareText,
  Pencil,
  Plus,
  PlusCircle,
  User,
} from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext';
import { CARGOS_OPCIONES, claseEstado, etiquetaEstado, formatearFecha, hoyISO } from './incentivosUtils';

const FORM_INICIAL = () => ({ trabajador: '', cargo: '', fecha: hoyISO(), titulo: '', motivo: '' });

/**
 * @param {object}   props
 * @param {object[]} props.incentivos     todos los incentivos
 * @param {{nombre:string,cargo:string}[]} props.trabajadores
 * @param {(i:object)=>boolean} props.onCrear      [ROL: Solo Admin]
 * @param {(i:object)=>boolean} props.onActualizar [ROL: Solo Admin]
 * @param {(id:number)=>Promise<boolean>} props.onEliminar [ROL: Solo Admin] true si se eliminó
 * @param {()=>void}            props.onIrAConsulta
 */
export default function IncentivosAdmin({ incentivos, trabajadores, onCrear, onActualizar, onEliminar, onIrAConsulta }) {
  const { showToast } = useToast();

  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null); // null = creando
  const [detalleId, setDetalleId] = useState(null);

  const editando = editandoId !== null ? incentivos.find((i) => i.id === editandoId) : null;
  const detalle = detalleId !== null ? incentivos.find((i) => i.id === detalleId) : null;

  const subirArriba = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const alCambiarTrabajador = (e) => {
    const nombre = e.target.value;
    const encontrado = trabajadores.find((t) => t.nombre === nombre);
    setForm((prev) => ({ ...prev, trabajador: nombre, cargo: encontrado?.cargo || prev.cargo }));
  };

  const alCambiar = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setForm(FORM_INICIAL());
  };

  // [ROL: Solo Admin] Cargar un incentivo en el formulario para editarlo
  const empezarEdicion = (item) => {
    setDetalleId(null);
    setEditandoId(item.id);
    setForm({ trabajador: item.trabajador, cargo: item.cargo, fecha: item.fecha, titulo: item.titulo, motivo: item.motivo });
    subirArriba();
  };

  // [ROL: Solo Admin] Crear o guardar cambios
  const guardarIncentivo = (e) => {
    e.preventDefault();
    const { trabajador, cargo, fecha, titulo, motivo } = form;

    if (!trabajador || !cargo || !fecha || !titulo.trim() || !motivo.trim()) {
      showToast('Completa todos los campos del incentivo.', 'error');
      return;
    }
    const datos = { trabajador, cargo, fecha, titulo: titulo.trim(), motivo: motivo.trim() };

    const ok = editando
      ? onActualizar({ ...editando, ...datos }) // conserva estado, respuesta y firma
      : onCrear({
          id: Date.now(),
          ...datos,
          asignadoPor: 'Administración',
          estado: 'pendiente',
          respuesta: '',
          firma: '',
          fechaConfirmacion: '',
        });
    if (!ok) return;

    showToast(editando ? 'Incentivo actualizado.' : `Incentivo creado para ${trabajador}.`);
    cancelarEdicion();
  };

  const eliminar = async (id) => {
    const eliminado = await onEliminar(id); // false si el usuario canceló
    if (!eliminado) return;
    if (id === editandoId) cancelarEdicion();
    if (id === detalleId) setDetalleId(null);
  };

  return (
    <section>
      <div className="admin-header">
        <div>
          <h2>Administrar incentivos</h2>
          <p>Crea, edita o elimina incentivos y consulta las respuestas de los trabajadores.</p>
        </div>
        <button type="button" className="secondary-btn" onClick={onIrAConsulta}>
          <User aria-hidden="true" /> Vista trabajador
        </button>
      </div>

      {detalle ? (
        /* ----- Respuesta del trabajador (solo lectura) ----- */
        <section className="admin-response">
          <button type="button" className="back-link" onClick={() => setDetalleId(null)}>
            <ArrowLeft aria-hidden="true" /> Volver a incentivos enviados
          </button>

          <div className="detail-card">
            <div className="detail-heading">
              <div className="detail-icon">
                <MessageSquareText aria-hidden="true" />
              </div>
              <div>
                <span className="detail-label">RESPUESTA DEL TRABAJADOR</span>
                <h2>{detalle.titulo}</h2>
              </div>
              <span className={`status ${claseEstado(detalle.estado)}`}>{etiquetaEstado(detalle.estado)}</span>
            </div>

            <div className="detail-grid">
              <div className="info-box">
                <span>Trabajador</span>
                <strong>{detalle.trabajador}</strong>
              </div>
              <div className="info-box">
                <span>Cargo</span>
                <strong>{detalle.cargo}</strong>
              </div>
              <div className="info-box">
                <span>Fecha</span>
                <strong>{formatearFecha(detalle.fecha)}</strong>
              </div>
              <div className="info-box">
                <span>Estado</span>
                <strong>{etiquetaEstado(detalle.estado)}</strong>
              </div>
            </div>

            <div className="reason-box">
              <h3>Motivo</h3>
              <p>{detalle.motivo}</p>
            </div>

            <div className="admin-answer-box">
              <h3>Respuesta del trabajador</h3>
              <p>{detalle.respuesta || 'El trabajador todavía no ha confirmado este incentivo.'}</p>
            </div>

            <div className="signature-box">
              <h3>Firma</h3>
              <div className="signature-display">
                {detalle.firma ? (
                  <img src={detalle.firma} alt="Firma del trabajador" />
                ) : (
                  <span>No se ha adjuntado una firma.</span>
                )}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <div className="admin-grid">
          {/* ----- [ROL: Solo Admin] Crear / editar incentivo ----- */}
          <section className="admin-card">
            <div className="admin-card-title">
              <div className="mini-icon">{editando ? <Pencil aria-hidden="true" /> : <Plus aria-hidden="true" />}</div>
              <div>
                <h3>{editando ? 'Editar incentivo' : 'Crear incentivo'}</h3>
                <p>
                  {editando
                    ? 'Modifica los datos; la respuesta del trabajador se conserva.'
                    : 'Elige exactamente a quién se le asignará.'}
                </p>
              </div>
            </div>

            <form className="admin-form" onSubmit={guardarIncentivo}>
              <div className="form-group">
                <label htmlFor="crear-trabajador">Trabajador</label>
                <select
                  id="crear-trabajador"
                  name="trabajador"
                  value={form.trabajador}
                  onChange={alCambiarTrabajador}
                  required
                >
                  <option value="">Selecciona un trabajador</option>
                  {trabajadores.map((t) => (
                    <option key={t.nombre} value={t.nombre}>
                      {t.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="crear-cargo">Cargo</label>
                  <select id="crear-cargo" name="cargo" value={form.cargo} onChange={alCambiar} required>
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
                  <input type="date" id="crear-fecha" name="fecha" value={form.fecha} onChange={alCambiar} required />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="crear-titulo">Título del incentivo</label>
                <input
                  type="text"
                  id="crear-titulo"
                  name="titulo"
                  placeholder="Ej. Reconocimiento por desempeño"
                  value={form.titulo}
                  onChange={alCambiar}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="crear-motivo">Motivo</label>
                <textarea
                  id="crear-motivo"
                  name="motivo"
                  rows={4}
                  placeholder="Explica por qué se asigna el incentivo..."
                  value={form.motivo}
                  onChange={alCambiar}
                  required
                />
              </div>

              <button type="submit" className="confirm-btn">
                <PlusCircle aria-hidden="true" />
                {editando ? 'Guardar cambios' : 'Crear incentivo'}
              </button>
              {editando && (
                <button type="button" className="secondary-btn" onClick={cancelarEdicion}>
                  Cancelar edición
                </button>
              )}
            </form>
          </section>

          {/* ----- Incentivos enviados: Ver / [ROL: Solo Admin] Editar / Eliminar ----- */}
          <section className="admin-card admin-list-card">
            <div className="admin-card-title">
              <div className="mini-icon">
                <ListChecks aria-hidden="true" />
              </div>
              <div>
                <h3>Incentivos enviados</h3>
                <p>Consulta el estado y las respuestas de cada trabajador.</p>
              </div>
            </div>

            <div className="admin-incentivos-list">
              {incentivos.length === 0 ? (
                <div className="empty-state compact">
                  <Gift aria-hidden="true" />
                  <h3>No hay incentivos</h3>
                  <p>Crea el primero desde el formulario.</p>
                </div>
              ) : (
                incentivos.map((item) => (
                  <article key={item.id} className="admin-incentivo-item">
                    <div className="admin-item-main">
                      <div className="admin-item-icon">
                        {item.estado === 'confirmado' ? (
                          <CheckCircle2 aria-hidden="true" />
                        ) : (
                          <Clock aria-hidden="true" />
                        )}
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
                      <span className={`status ${claseEstado(item.estado)}`}>{etiquetaEstado(item.estado)}</span>
                      <div className="admin-item-buttons">
                        <button
                          type="button"
                          className="view-btn"
                          onClick={() => {
                            setDetalleId(item.id);
                            subirArriba();
                          }}
                        >
                          {item.estado === 'confirmado' ? 'Ver respuesta' : 'Ver incentivo'}
                          <ArrowRight aria-hidden="true" />
                        </button>
                        {/* [ROL: Solo Admin] Editar / Eliminar */}
                        <button type="button" className="secondary-btn" onClick={() => empezarEdicion(item)}>
                          Editar
                        </button>
                        <button type="button" className="secondary-btn" onClick={() => eliminar(item.id)}>
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
