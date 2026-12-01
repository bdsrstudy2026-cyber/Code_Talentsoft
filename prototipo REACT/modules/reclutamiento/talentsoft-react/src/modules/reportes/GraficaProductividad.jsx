import { fmt, getTaller, lineasPorTaller } from './datos';

const ANCHO = 560;
const ALTO = 220;
const MARGEN = { top: 15, right: 32, bottom: 40, left: 32 };
const MAX_PROD = 100;
const MAX_RETARDO = 12;

export default function GraficaProductividad({ taller }) {
    const lineas = lineasPorTaller(taller);

    const w = ANCHO - MARGEN.left - MARGEN.right;
    const h = ALTO - MARGEN.top - MARGEN.bottom;
    const grupoAncho = w / lineas.length;
    const barraAncho = Math.min(26, grupoAncho / 3.2);
    const base = MARGEN.top + h;

    const yProd = v => MARGEN.top + h - (v / MAX_PROD) * h;
    const yRet = v => MARGEN.top + h - (v / MAX_RETARDO) * h;

    // Línea crítica = la de más horas de retardo
    const critica = lineas.reduce((a, b) => (b.retardo > a.retardo ? b : a), lineas[0]);
    const otras = lineas.filter(l => l.nombre !== critica.nombre);
    const promedioOtras = otras.reduce((s, l) => s + l.productividad, 0) / otras.length;
    const impacto = ((critica.productividad - promedioOtras) / promedioOtras) * 100;

    return (
        <div className="rep-chart-card">
            <div className="rep-chart-head">
                <div>
                    <h3>Productividad vs Horas de Retardo</h3>
                    <p>Por línea de confección · {getTaller(taller).nombre}</p>
                </div>
                <span className="rep-chart-tag risk">Riesgo: {critica.nombre}</span>
            </div>

            <div className="rep-insight risk">
                <i className="bx bx-error" />
                <span>
                    <strong>Línea crítica:</strong> {critica.nombre} acumula {fmt(critica.retardo)}h
                    de retardo este mes, impactando la productividad en {fmt(impacto, 1)}%
                    respecto al promedio de las demás líneas.
                </span>
            </div>

            <div className="rep-chart-svg-wrap">
                <svg viewBox={`0 0 ${ANCHO} ${ALTO}`}>
                    {/* Eje izquierdo: productividad */}
                    {[0, 1, 2, 3, 4].map(i => {
                        const val = (MAX_PROD / 4) * i;
                        const yy = yProd(val);
                        return (
                            <g key={`p${i}`}>
                                <line x1={MARGEN.left} x2={MARGEN.left + w} y1={yy} y2={yy} className="rep-grid-line" />
                                <text x={MARGEN.left - 6} y={yy + 3} textAnchor="end" className="rep-axis-text">
                                    {Math.round(val)}%
                                </text>
                            </g>
                        );
                    })}

                    {/* Eje derecho: horas de retardo */}
                    {[0, 1, 2, 3, 4].map(i => {
                        const val = (MAX_RETARDO / 4) * i;
                        return (
                            <text key={`r${i}`} x={MARGEN.left + w + 6} y={yRet(val) + 3} className="rep-axis-text">
                                {Math.round(val)}h
                            </text>
                        );
                    })}

                    {lineas.map((l, i) => {
                        const centro = MARGEN.left + grupoAncho * i + grupoAncho / 2;
                        return (
                            <g key={l.nombre}>
                                <rect
                                    x={centro - barraAncho - 3} y={yProd(l.productividad)}
                                    width={barraAncho} height={base - yProd(l.productividad)}
                                    rx={3} className="rep-bar-productividad"
                                />
                                <rect
                                    x={centro + 3} y={yRet(l.retardo)}
                                    width={barraAncho} height={base - yRet(l.retardo)}
                                    rx={3} className="rep-bar-retardo"
                                />
                                <text x={centro} y={ALTO - 6} textAnchor="middle" className="rep-axis-text">
                                    {l.nombre}
                                </text>
                            </g>
                        );
                    })}
                </svg>
            </div>

            <div className="rep-chart-legend">
                <span className="rep-legend-item">
                    <span className="rep-legend-dot" style={{ background: 'var(--color-azul)' }} />
                    Productividad (%)
                </span>
                <span className="rep-legend-item">
                    <span className="rep-legend-dot" style={{ background: 'var(--rep-bad)' }} />
                    Horas de retardo
                </span>
            </div>
        </div>
    );
}
