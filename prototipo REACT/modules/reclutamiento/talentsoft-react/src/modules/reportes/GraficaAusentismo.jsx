import { AUSENTISMO, MESES_LABEL, fmt, getTaller } from './datos';

const ANCHO = 560;
const ALTO = 220;
const MARGEN = { top: 15, right: 15, bottom: 28, left: 32 };

export default function GraficaAusentismo({ taller }) {
    const { mult } = getTaller(taller);
    const proyeccion = AUSENTISMO.proyeccion.map(v => v * mult);
    const real = AUSENTISMO.real.map(v => v * mult);
    const meta = AUSENTISMO.meta * mult;

    const w = ANCHO - MARGEN.left - MARGEN.right;
    const h = ALTO - MARGEN.top - MARGEN.bottom;

    const maxValor = Math.max(...proyeccion, ...real) * 1.15;
    const x = i => MARGEN.left + (i / (MESES_LABEL.length - 1)) * w;
    const y = v => MARGEN.top + h - (v / maxValor) * h;

    const puntos = serie => serie.map((v, i) => `${x(i)},${y(v)}`).join(' ');

    const ultimo = real[real.length - 1];
    const reduccion = ((proyeccion[0] - ultimo) / proyeccion[0]) * 100;

    return (
        <div className="rep-chart-card">
            <div className="rep-chart-head">
                <div>
                    <h3>Evolución de Ausentismo Mensual</h3>
                    <p>Comparativo: proyección sin sistema vs. gestión con Talentsoft</p>
                </div>
                <span className="rep-chart-tag good">
                    {reduccion >= 0 ? '↓' : '↑'} {fmt(Math.abs(reduccion), 0)}%
                </span>
            </div>

            <div className="rep-insight good">
                <i className="bx bx-check-circle" />
                <span>
                    <strong>Impacto real:</strong> el ausentismo bajó de {fmt(proyeccion[0], 0)}%
                    en {MESES_LABEL[0]} a {fmt(ultimo)}% en {MESES_LABEL[MESES_LABEL.length - 1]}
                    {' '}— una reducción del {fmt(Math.abs(reduccion), 0)}% frente al punto de partida.
                    <span className="rep-insight-note">
                        La curva "proyección" es un estimado de referencia, no un dato medido.
                    </span>
                </span>
            </div>

            <div className="rep-chart-svg-wrap">
                <svg viewBox={`0 0 ${ANCHO} ${ALTO}`}>
                    {/* Cuadrícula + eje Y */}
                    {[0, 1, 2, 3, 4].map(i => {
                        const yy = MARGEN.top + (h / 4) * i;
                        return (
                            <g key={i}>
                                <line x1={MARGEN.left} x2={MARGEN.left + w} y1={yy} y2={yy} className="rep-grid-line" />
                                <text x={MARGEN.left - 6} y={yy + 3} textAnchor="end" className="rep-axis-text">
                                    {Math.round(maxValor - (maxValor / 4) * i)}%
                                </text>
                            </g>
                        );
                    })}

                    {/* Meses */}
                    {MESES_LABEL.map((mes, i) => (
                        <text key={mes} x={x(i)} y={ALTO - 6} textAnchor="middle" className="rep-axis-text">
                            {mes}
                        </text>
                    ))}

                    {/* Meta */}
                    <line x1={MARGEN.left} x2={MARGEN.left + w} y1={y(meta)} y2={y(meta)} className="rep-goal-line" />
                    <text x={MARGEN.left + w - 2} y={y(meta) - 5} textAnchor="end" className="rep-goal-label">
                        Meta {fmt(meta, 0)}%
                    </text>

                    {/* Proyección sin sistema */}
                    <polyline points={puntos(proyeccion)} className="rep-line-projection" />
                    {proyeccion.map((v, i) => (
                        <circle key={i} cx={x(i)} cy={y(v)} r={3.5} className="rep-line-dot-projection" />
                    ))}

                    {/* Real con Talentsoft */}
                    <polyline points={puntos(real)} className="rep-line-real" />
                    {real.map((v, i) => (
                        <circle key={i} cx={x(i)} cy={y(v)} r={4} className="rep-line-dot" />
                    ))}
                </svg>
            </div>

            <div className="rep-chart-legend">
                <span className="rep-legend-item">
                    <span className="rep-legend-dot" style={{ background: 'var(--color-texto-suave)' }} />
                    Proyección sin sistema
                </span>
                <span className="rep-legend-item">
                    <span className="rep-legend-dot" style={{ background: 'var(--color-primario)' }} />
                    Con Talentsoft
                </span>
            </div>
        </div>
    );
}
