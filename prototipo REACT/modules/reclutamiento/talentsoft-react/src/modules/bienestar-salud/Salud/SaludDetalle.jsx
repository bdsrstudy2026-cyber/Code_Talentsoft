/* =========================================================
   Salud Ocupacional — DETALLE de un material (solo lectura)

   Lo usan las dos vistas (consulta y administrativa). Solo permite
   ver / descargar el PDF; no modifica nada.
   ========================================================= */
import { ArrowLeft, Download, Eye, FileText, HeartPulse } from 'lucide-react';
import { abrirPdf, descargarPdf, destinatariosTexto, formatearFecha } from './saludUtils';

export default function SaludDetalle({ material, onVolver }) {
  return (
    <section className="detail-section">
      <button className="back-link" type="button" onClick={onVolver}>
        <ArrowLeft aria-hidden="true" /> Volver a Salud Ocupacional
      </button>

      <div className="detail-card">
        <div className="detail-heading">
          <div className="detail-icon">
            <HeartPulse aria-hidden="true" />
          </div>
          <div>
            <span className="detail-label">SALUD OCUPACIONAL</span>
            <h2>{material.asunto}</h2>
          </div>
        </div>

        <div className="detail-grid">
          <div className="info-box">
            <span>Fecha</span>
            <strong>{formatearFecha(material.fecha)}</strong>
          </div>
          <div className="info-box">
            <span>Dirigido a</span>
            <strong>{destinatariosTexto(material.destinatarios)}</strong>
          </div>
        </div>

        <div className="reason-box">
          <h3>Descripción</h3>
          <p>{material.descripcion}</p>
        </div>

        <div className="pdf-box">
          <div className="pdf-icon">
            <FileText aria-hidden="true" />
          </div>
          <div>
            <strong>{material.pdfName}</strong>
            <span>Documento PDF</span>
          </div>
          {material.pdfData && (
            <div className="detail-actions">
              <button type="button" className="secondary-btn" onClick={() => abrirPdf(material.pdfData)}>
                <Eye aria-hidden="true" /> Ver PDF
              </button>
              <button
                type="button"
                className="primary-btn"
                onClick={() => descargarPdf(material.pdfData, material.pdfName)}
              >
                <Download aria-hidden="true" /> Descargar
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
