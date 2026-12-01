import './reportes.css';
import GraficaAusentismo from './GraficaAusentismo';
import GraficaProductividad from './GraficaProductividad';
import useReportes from './hooks/useReportes';
import { useToast } from '../../contexts/ToastContext';
import { DOCUMENTOS, MESES_NOMBRE, MESES_VALUE, TALLERES, fmt, getTaller } from './datos';

/* Flecha + color de tendencia.
   positivoEsBueno = true  → que SUBA es bueno (productividad)
   positivoEsBueno = false → que BAJE es bueno (ausentismo, retardo)
   Clases del CSS: "down" = verde, "up" = rojo, "neutral" = gris. */
function Tendencia({ cambio, positivoEsBueno, etiqueta, sufijo = '%' }) {
    const sube = cambio >= 0;
    const esBueno = positivoEsBueno ? sube : !sube;
    const clase = Math.abs(cambio) < 0.05 ? 'neutral' : esBueno ? 'down' : 'up';
    return (
        <div className={`rep-kpi-trend ${clase}`}>
            <i className={`bx ${sube ? 'bx-up-arrow-alt' : 'bx-down-arrow-alt'}`} />{' '}
            {sube ? '+' : ''}{fmt(cambio)}{sufijo} {etiqueta}
        </div>
    );
}

function KpiCard({ icono, valor, etiqueta, alerta = false, children }) {
    return (
        <div className={`stat-card${alerta ? ' rep-kpi-alert' : ''}`}>
            <div className="stat-icon"><i className={`bx ${icono}`} /></div>
            <div>
                <div className="stat-value">{valor}</div>
                <div className="stat-label">{etiqueta}</div>
                {children}
            </div>
        </div>
    );
}

export default function Reportes() {
    const { showToast } = useToast();

    const {
        mesIndex, setMesIndex, taller, setTaller,
        girando, kpis, actualizar, descargar,
    } = useReportes({ onToast: showToast });

    const nombreTaller = getTaller(taller).nombre;
    const periodoTexto = `${MESES_NOMBRE[mesIndex]} ${MESES_VALUE[mesIndex].slice(0, 4)}`;

    return (
        <div className="rep-page">

            {/* HEADER */}
            <div className="section-head">
                <div>
                    <h1>Reportes e Indicadores Estadísticos</h1>
                    <p>Análisis de gestión humana</p>
                </div>
                <button type="button" className="btn-secondary" onClick={actualizar}>
                    <i className={`bx bx-refresh${girando ? ' rep-spin' : ''}`} />
                    Actualizar datos
                </button>
            </div>

            {/* FILTROS */}
            <div className="rep-filters">
                <div className="rep-filter-group">
                    <label className="rep-filter-label" htmlFor="rep-mes-select">
                        <i className="bx bx-filter-alt" /> Filtros del período · Mes
                    </label>
                    <select
                        id="rep-mes-select"
                        className="rep-filter-select"
                        value={mesIndex}
                        onChange={e => setMesIndex(Number(e.target.value))}
                    >
                        {MESES_NOMBRE.map((mes, i) => (
                            <option key={mes} value={i}>{mes} 2026</option>
                        ))}
                    </select>
                </div>

                <div className="rep-filter-group grow">
                    <span className="rep-filter-label">Taller / Área</span>
                    <div className="rep-pill-group">
                        {TALLERES.map(t => (
                            <button
                                key={t.id}
                                type="button"
                                className={`rep-pill${taller === t.id ? ' active' : ''}`}
                                onClick={() => setTaller(t.id)}
                            >
                                {t.nombre}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* KPIs */}
            <section className="dashboard-grid rep-kpi-grid">
                <KpiCard icono="bx-user-x" valor={`${fmt(kpis.ausentismo)}%`} etiqueta="Ausentismo del mes">
                    <Tendencia cambio={kpis.cambioAusentismo} positivoEsBueno={false} etiqueta={`vs ${kpis.etiquetaAnterior}`} />
                </KpiCard>

                <KpiCard icono="bx-time-five" valor={`${fmt(kpis.horasRetardo)}h`} etiqueta="Horas retardo mes" alerta>
                    <Tendencia cambio={kpis.cambioHoras} positivoEsBueno={false} etiqueta={`vs ${kpis.etiquetaAnterior}`} sufijo="h" />
                </KpiCard>

                <KpiCard icono="bx-trending-up" valor={`${fmt(kpis.productividad)}%`} etiqueta="Productividad media">
                    <Tendencia cambio={kpis.cambioProductividad} positivoEsBueno etiqueta={`vs ${kpis.etiquetaAnterior}`} />
                </KpiCard>

                <KpiCard icono="bx-bell" valor={kpis.novedades} etiqueta="Novedades emitidas">
                    <div className="rep-kpi-trend neutral">{kpis.justificadas} justificadas</div>
                </KpiCard>
            </section>

            {/* GRÁFICAS */}
            <section className="rep-charts-grid">
                <GraficaAusentismo taller={taller} />
                <GraficaProductividad taller={taller} />
            </section>

            {/* EXPORTACIÓN */}
            <section className="rep-docs-card">
                <div className="rep-docs-head">
                    <div className="rep-docs-head-icon"><i className="bx bx-file" /></div>
                    <div>
                        <h3>Exportación de Documentos Legales</h3>
                        <p>Generación de archivos para cumplimiento normativo y auditoría</p>
                    </div>
                </div>

                <p className="rep-docs-period">Período: <span>{periodoTexto} · {nombreTaller}</span></p>

                {DOCUMENTOS.map(doc => (
                    <div className="rep-doc-row" key={doc.id}>
                        <div className="rep-doc-icon"><i className={`bx ${doc.icono}`} /></div>
                        <div className="rep-doc-info">
                            <h4>
                                {doc.titulo}{' '}
                                <span className={`rep-doc-format ${doc.formato}`}>{doc.formato.toUpperCase()}</span>
                            </h4>
                            <p>{doc.descripcion}</p>
                            <span className="size">Tamaño estimado: {doc.tamano}</span>
                        </div>
                        <div className="rep-doc-actions">
                            <button
                                type="button"
                                className={`rep-btn-descargar ${doc.formato}`}
                                onClick={() => descargar(doc.id)}
                            >
                                <i className="bx bx-download" /> Descargar
                            </button>
                            <button type="button" className="rep-btn-imprimir" title="Imprimir" onClick={() => window.print()}>
                                <i className="bx bx-printer" />
                            </button>
                        </div>
                    </div>
                ))}
            </section>

            {/* NOTA LEGAL */}
            <div className="rep-legal-note">
                <i className="bx bx-info-circle" />
                <span>
                    Los documentos exportados siguen los formatos requeridos por el{' '}
                    <strong>Ministerio del Trabajo de Colombia</strong> y el <strong>SENA</strong>.
                    Para reportes de seguridad social, use el archivo plano PILA. Conserve los
                    registros por un mínimo de 5 años según la normativa vigente.
                </span>
            </div>

        </div>
    );
}