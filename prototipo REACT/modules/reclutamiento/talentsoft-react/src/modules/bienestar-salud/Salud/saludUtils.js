/* =========================================================
   Salud Ocupacional — constantes y utilidades compartidas por
   Salud.jsx, SaludAdmin.jsx, SaludConsulta.jsx y SaludDetalle.jsx
   ========================================================= */
import { ROLES } from '../../../config/roles';

export const STORAGE_KEY = 'talentsoft_salud_ocupacional';

/** Rol de la app → grupo de destinatarios del módulo. Edita aquí si cambia la nomenclatura. */
export const DESTINATARIO_POR_ROL = {
  [ROLES.ADMIN]: 'empleados',
  [ROLES.RECRUITER]: 'entrevistadores',
  [ROLES.PLANT_MANAGER]: 'jefes',
  [ROLES.SUPERVISOR]: 'jefes',
  [ROLES.OPERATOR]: 'empleados',
};

export const DESTINATARIOS = [
  { value: 'todos', label: 'Todos los empleados' },
  { value: 'empleados', label: 'Empleados' },
  { value: 'jefes', label: 'Jefes' },
  { value: 'entrevistadores', label: 'Entrevistadores' },
];

export const DATOS_INICIALES = [
  {
    id: 1,
    asunto: 'Pausas activas durante la jornada',
    descripcion:
      'Realiza pausas activas durante la jornada laboral para disminuir la fatiga y favorecer el bienestar físico.',
    fecha: '2026-08-23',
    destinatarios: ['todos'],
    pdfName: 'Ejercicios_pausas_activas.pdf',
    pdfData: '',
  },
];

export function cargarMateriales() {
  try {
    const guardados = localStorage.getItem(STORAGE_KEY);
    if (guardados) return JSON.parse(guardados);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DATOS_INICIALES));
  } catch {
    /* se usan los datos de ejemplo */
  }
  return [...DATOS_INICIALES];
}

/** Fecha local de hoy en formato YYYY-MM-DD. */
export function hoyISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatearFecha(value) {
  if (!value) return 'Sin fecha';
  return new Date(`${value}T00:00:00`).toLocaleDateString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function normalizarDestinatarios(values) {
  if (values.includes('todos')) return ['todos'];
  return [...new Set(values)];
}

export function destinatariosTexto(values) {
  const mapa = Object.fromEntries(DESTINATARIOS.map((d) => [d.value, d.label]));
  return values.map((v) => mapa[v] || v).join(', ');
}

/** Los navegadores bloquean abrir "data:" en una pestaña nueva; se convierte a Blob primero. */
export async function abrirPdf(dataUrl) {
  const blob = await (await fetch(dataUrl)).blob();
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export function descargarPdf(dataUrl, nombre) {
  const enlace = document.createElement('a');
  enlace.href = dataUrl;
  enlace.download = nombre;
  enlace.click();
}
