/* =========================================================
   Incentivos — VISTA DE CONSULTA (todos los roles)

   Lista los incentivos dirigidos al usuario con sesión y muestra su
   detalle. No hay crear / editar / eliminar. Lo único que puede hacer
   el destinatario es CONFIRMAR la recepción (mensaje + firma + cargo),
   controlado por PERMITIR_CONFIRMACION.
   ========================================================= */
import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Award, Check, CheckCircle2, Gift } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext';
import {
  CARGOS_OPCIONES,
  PERMITIR_CONFIRMACION,
  claseEstado,
  etiquetaEstado,
  formatearFecha,
} from './incentivosUtils';

/**
 * @param {object}   props
 * @param {object[]} props.incentivos   solo los del usuario actual
 * @param {(id:number, datos:{respuesta:string,cargo:string,firma:string})=>boolean} props.onConfirmar
 */
export default function IncentivosConsulta({ incentivos, onConfirmar }) {
  const { showToast } = useToast();

  const [detalleId, setDetalleId] = useState(null);
  const [respuesta, setRespuesta] = useState('');
  const [cargoRespuesta, setCargoRespuesta] = useState('');
  const [firmaPreview, setFirmaPreview] = useState('');
  const firmaInputRef = useRef(null);

  const subirArriba = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const actual = detalleId !== null ? incentivos.find((item) => item.id === detalleId) : null;

  const abrirDetalle = (item) => {
    setDetalleId(item.id);
    setRespuesta(item.respuesta || '');
    setCargoRespuesta(item.cargo || '');
    setFirmaPreview(item.firma || '');
    if (firmaInputRef.current) firmaInputRef.current.value = '';
    subirArriba();
  };

  const volverALista = () => {
    setDetalleId(null);
    subirArriba();
  };

  const alCambiarFirma = (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo) {
      setFirmaPreview('');
      return;
    }
    if (!archivo.type.startsWith('image/')) {
      showToast('Selecciona una imagen para la firma.', 'error');
      e.target.value = '';
      setFirmaPreview('');
      return;
    }
    const lector = new FileReader();
    lector.onload = (evento) => setFirmaPreview(String(evento.target.result));
    lector.readAsDataURL(archivo);
  };

  const confirmar = (e) => {
    e.preventDefault();
    if (!actual) return;
    if (!respuesta.trim()) {
      showToast('Escribe una respuesta antes de confirmar el incentivo.', 'error');
      return;
    }
    if (!cargoRespuesta) {
      showToast('Selecciona tu cargo antes de confirmar el incentivo.', 'error');
      return;
    }
    const ok = onConfirmar(actual.id, {
      respuesta: respuesta.trim(),
      cargo: cargoRespuesta,
      firma: firmaPreview || actual.firma || '',
    });
    if (ok) {
      showToast('El incentivo fue confirmado correctamente.');
      subirArriba();
    }
  };

  /* ---------------- Detalle ---------------- */
  if (actual) {
    const confirmado = actual.estado === 'confirmado';
    return (
      <section className="detail-section">
        <button className="back-link" type="button" onClick={volverALista}>
          <ArrowLeft aria-hidden="true" /> Volver a mis incentivos
        </button>

        <div className="detail-card">
          <div className="detail-heading">
            <div className="detail-icon">
              <Gift aria-hidden="true" />
            </div>
            <div>
              <span className="detail-label">INCENTIVO</span>
              <h2>{actual.titulo}</h2>
            </div>
            <span className={`status ${claseEstado(actual.estado)}`}>{etiquetaEstado(actual.estado)}</span>
          </div>

          <div className="detail-grid">
            <div className="info-box">
              <span>Trabajador</span>
              <strong>{actual.trabajador}</strong>
            </div>
            <div className="info-box">
              <span>Cargo</span>
              <strong>{actual.cargo}</strong>
            </div>
            <div className="info-box">
              <span>Fecha</span>
              <strong>{formatearFecha(actual.fecha)}</strong>
            </div>
            <div className="info-box">
              <span>Asignado por</span>
              <strong>{actual.asignadoPor}</strong>
            </div>
          </div>

          <div className="reason-box">
            <h3>Motivo del incentivo</h3>
            <p>{actual.motivo}</p>
          </div>

          {confirmado ? (
            <div className="confirmation-result">
              <div className="result-icon">
                <Check aria-hidden="true" />
              </div>
              <div>
                <h3>Incentivo confirmado</h3>
                <p>
                  Tu respuesta fue registrada
                  {actual.fechaConfirmacion ? ` el ${formatearFecha(actual.fechaConfirmacion)}` : ''}.
                </p>
              </div>
            </div>
          ) : (
            /* Confirmación de recepción por parte del destinatario (no es CRUD del incentivo) */
            PERMITIR_CONFIRMACION && (
              <form className="confirmation-form" onSubmit={confirmar}>
                <div className="form-heading">
                  <h3>Respuesta del trabajador</h3>
                  <p>Puedes escribir un mensaje y adjuntar tu firma para dejar constancia de la confirmación.</p>
                </div>

                <label htmlFor="respuesta">Mensaje</label>
                <textarea
                  id="respuesta"
                  rows={5}
                  placeholder="Escribe una respuesta al administrador..."
                  value={respuesta}
                  onChange={(e) => setRespuesta(e.target.value)}
                />

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="firma">Firma</label>
                    <input
                      type="file"
                      id="firma"
                      ref={firmaInputRef}
                      accept="image/png,image/jpeg,image/jpg"
                      onChange={alCambiarFirma}
                    />
                    <small>Sube una imagen de tu firma.</small>
                    {firmaPreview && (
                      <div className="firma-preview">
                        <img src={firmaPreview} alt="Vista previa de la firma" />
                      </div>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="cargo">Cargo</label>
                    <select id="cargo" value={cargoRespuesta} onChange={(e) => setCargoRespuesta(e.target.value)}>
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
                  <CheckCircle2 aria-hidden="true" />
                  Confirmar incentivo
                </button>
              </form>
            )
          )}
        </div>
      </section>
    );
  }

  /* ---------------- Lista ---------------- */
  return (
    <section className="incentivos-section">
      <div className="section-title">
        <div>
          <h2>Mis incentivos</h2>
          <p>Solo aparecen los incentivos dirigidos al usuario actual.</p>
        </div>
        <span className="count-badge">
          {incentivos.length} {incentivos.length === 1 ? 'incentivo' : 'incentivos'}
        </span>
      </div>

      {incentivos.length === 0 ? (
        <div className="empty-state">
          <Gift aria-hidden="true" />
          <h3>No tienes incentivos asignados</h3>
          <p>Cuando administración te asigne uno, aparecerá aquí.</p>
        </div>
      ) : (
        <div className="incentivos-list">
          {incentivos.map((item) => (
            <article key={item.id} className={`incentivo-card ${item.estado}`}>
              <div className="card-icon">
                {item.estado === 'confirmado' ? <Award aria-hidden="true" /> : <Gift aria-hidden="true" />}
              </div>
              <div className="card-content">
                <div className="card-top">
                  <h3>{item.titulo}</h3>
                  <span className={`status ${claseEstado(item.estado)}`}>{etiquetaEstado(item.estado)}</span>
                </div>
                <p>{item.motivo}</p>
                <small>
                  {formatearFecha(item.fecha)} · {item.asignadoPor}
                </small>
              </div>
              <button type="button" className="view-btn" onClick={() => abrirDetalle(item)}>
                Ver incentivo <ArrowRight aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
