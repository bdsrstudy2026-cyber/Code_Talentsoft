/* =====================================================
   DATOS Y CÁLCULOS DEL MÓDULO REPORTES

   Todo son números de EJEMPLO (igual que en la versión HTML).
   Cuando exista backend, reemplaza estas constantes por lo que
   devuelva el servidor (por ejemplo con un hook useReportes) y
   los componentes no cambian.
===================================================== */

export const MESES_LABEL = ['Ene', 'Feb', 'Mar', 'Abr', 'May'];
export const MESES_NOMBRE = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo'];
export const MESES_VALUE = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05'];

export const AUSENTISMO = {
    proyeccion: [14, 13, 12, 11.2, 10.5],
    real: [14, 10.5, 7.8, 5.6, 4.1],
    meta: 5,
};

export const KPI_POR_MES = [
    { horasRetardo: 31.2, productividad: 84.1, novedades: 15, justificadas: 9 },
    { horasRetardo: 29.6, productividad: 85.4, novedades: 14, justificadas: 10 },
    { horasRetardo: 28.9, productividad: 86.7, novedades: 16, justificadas: 11 },
    { horasRetardo: 27.1, productividad: 87.5, novedades: 17, justificadas: 12 },
    { horasRetardo: 27.8, productividad: 88.8, novedades: 18, justificadas: 12 },
];

export const TALLERES = [
    { id: 'todos', nombre: 'Todos', mult: 1 },
    { id: 'tallerA', nombre: 'Taller A', mult: 0.85 },
    { id: 'tallerB', nombre: 'Taller B', mult: 1.18 },
    { id: 'tallerC', nombre: 'Taller C', mult: 0.97 },
];

export const LINEAS_BASE = [
    { nombre: 'Camisas', productividad: 89, retardo: 5.2 },
    { nombre: 'Pantalones', productividad: 85, retardo: 6.1 },
    { nombre: 'Deportiva', productividad: 93, retardo: 4.0 },
    { nombre: 'Ropa Interior', productividad: 79, retardo: 9.4 },
    { nombre: 'Uniformes', productividad: 87, retardo: 3.1 },
];

export const DOCUMENTOS = [
    {
        id: 'reporte_asistencia_sena',
        titulo: 'Exportar Reporte de Asistencia (SENA)',
        formato: 'pdf',
        descripcion: 'Formato oficial — resumen del período seleccionado',
        tamano: '248 KB',
        icono: 'bxs-file-pdf',
    },
    {
        id: 'archivo_plano_nomina',
        titulo: 'Exportar Archivo Plano de Nómina',
        formato: 'xls',
        descripcion: 'PILA · Seguridad Social · Período seleccionado',
        tamano: '186 KB',
        icono: 'bxs-file-export',
    },
    {
        id: 'balance_horas_trabajadas',
        titulo: 'Descargar Balance de Horas Trabajadas',
        formato: 'xls',
        descripcion: 'Resumen por línea de confección · Exportar a Excel',
        tamano: '132 KB',
        icono: 'bx-time-five',
    },
];


/* =====================================================
   UTILIDADES
===================================================== */

export function fmt(numero, decimales = 1) {
    return numero.toLocaleString('es-CO', {
        minimumFractionDigits: decimales,
        maximumFractionDigits: decimales,
    });
}

export function getTaller(id) {
    return TALLERES.find(t => t.id === id) || TALLERES[0];
}

export function lineasPorTaller(tallerId) {
    const { mult } = getTaller(tallerId);
    return LINEAS_BASE.map(l => ({
        nombre: l.nombre,
        productividad: Math.min(99, Math.round(l.productividad * (2 - mult))),
        retardo: Math.round(l.retardo * mult * 10) / 10,
    }));
}

export function calcularKPIs(mesIndex, tallerId) {
    const { mult } = getTaller(tallerId);
    const mesActual = KPI_POR_MES[mesIndex];
    const mesAnterior = KPI_POR_MES[mesIndex - 1] || mesActual;

    const ausentismo = AUSENTISMO.real[mesIndex] * mult;
    const ausentismoAnterior = AUSENTISMO.real[Math.max(0, mesIndex - 1)] * mult;
    const cambioAusentismo = ausentismoAnterior
        ? ((ausentismo - ausentismoAnterior) / ausentismoAnterior) * 100
        : 0;

    const horasRetardo = mesActual.horasRetardo * mult;
    const cambioHoras = horasRetardo - mesAnterior.horasRetardo * mult;

    const productividad = Math.min(99, mesActual.productividad * (2 - mult));
    const cambioProductividad =
        productividad - Math.min(99, mesAnterior.productividad * (2 - mult));

    const novedades = Math.round(mesActual.novedades * mult);
    const justificadas = Math.min(novedades, Math.round(mesActual.justificadas * mult));

    return {
        ausentismo, cambioAusentismo,
        horasRetardo, cambioHoras,
        productividad, cambioProductividad,
        novedades, justificadas,
        etiquetaAnterior: mesIndex > 0 ? MESES_LABEL[mesIndex - 1] : 'mes anterior',
    };
}

export function construirCSVResumen(tallerId) {
    const filas = [
        ['Línea de confección', 'Productividad (%)', 'Horas de retardo'],
        ...lineasPorTaller(tallerId).map(l => [l.nombre, l.productividad, l.retardo]),
    ];
    return filas.map(f => f.join(',')).join('\n');
}

export function descargarArchivo(nombre, contenido, tipo) {
    const blob = new Blob([contenido], { type: tipo });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombre;
    a.click();
    URL.revokeObjectURL(url);
}