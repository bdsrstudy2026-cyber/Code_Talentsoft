/* =========================================================
   Salud Ocupacional — VISTA DE CONSULTA (solo lectura)

   La ven todos los roles. No contiene ningún formulario ni botón
   de crear / editar / eliminar: solo lista los materiales dirigidos
   al usuario y permite abrir su detalle.
   ========================================================= */
import { ArrowRight, FileText, HeartPulse } from 'lucide-react';
import { formatearFecha } from './saludUtils';

/** @param {{ materiales: object[], onVer: (id:number)=>void }} props  materiales ya filtrados por destinatario */
export default function SaludConsulta({ materiales, onVer }) {
  return (
    <section className="view-section">
      <div className="section-title">
        <div>
          <h2>Salud Ocupacional</h2>
          <p>Consulta los materiales dirigidos a ti o a todos los empleados.</p>
        </div>
        <span className="count-badge">
          {materiales.length} {materiales.length === 1 ? 'material' : 'materiales'}
        </span>
      </div>

      {materiales.length === 0 ? (
        <div className="empty-state">
          <FileText aria-hidden="true" />
          <h3>No hay materiales disponibles</h3>
          <p>Cuando se publique un material dirigido a ti, aparecerá aquí.</p>
        </div>
      ) : (
        <div className="materials-list">
          {materiales.map((material) => (
            <article key={material.id} className="material-card">
              <div className="card-icon">
                <HeartPulse aria-hidden="true" />
              </div>
              <div className="card-content">
                <h3>{material.asunto}</h3>
                <p>{material.descripcion}</p>
                <small>
                  {formatearFecha(material.fecha)} · {material.pdfName}
                </small>
              </div>
              <button type="button" className="view-btn" onClick={() => onVer(material.id)}>
                Ver material <ArrowRight aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
