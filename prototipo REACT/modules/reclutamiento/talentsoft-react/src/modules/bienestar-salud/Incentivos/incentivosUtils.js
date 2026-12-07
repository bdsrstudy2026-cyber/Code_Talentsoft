/* =========================================================
   Incentivos — constantes y utilidades compartidas por
   Incentivos.jsx, IncentivosAdmin.jsx e IncentivosConsulta.jsx
   ========================================================= */
import { ROLES } from '../../../config/roles';
import { MOCK_USERS } from '../../../data/mockUsers';

export const STORAGE_KEY = 'talentsoft_incentivos';

/**
 * [ROL: todos los no-admin] El destinatario de un incentivo puede CONFIRMAR su recepción
 * (mensaje + firma). No modifica el incentivo (título, motivo, fecha...), solo deja constancia.
 * Pon `false` si quieres lectura 100 % estricta: el formulario de confirmación desaparece.
 */
export const PERMITIR_CONFIRMACION = true;

/** Opciones del campo "Cargo" (igual que en el prototipo). */
export const CARGOS_OPCIONES = ['Empleado', 'Jefe', 'Entrevistador', 'Administrador'];

/** Rol de la app → cargo que se muestra en los incentivos. Edita aquí si cambia la nomenclatura. */
export const CARGO_POR_ROL = {
  [ROLES.ADMIN]: 'Administrador',
  [ROLES.RECRUITER]: 'Entrevistador',
  [ROLES.PLANT_MANAGER]: 'Jefe',
  [ROLES.SUPERVISOR]: 'Jefe',
  [ROLES.OPERATOR]: 'Empleado',
};

export const DATOS_INICIALES = [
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
    fechaConfirmacion: '',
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
    fechaConfirmacion: '2026-08-10',
  },
];

export function cargarIncentivos() {
  try {
    const guardados = localStorage.getItem(STORAGE_KEY);
    if (guardados) return JSON.parse(guardados);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DATOS_INICIALES));
  } catch (error) {
    console.warn('No se pudieron leer los incentivos guardados.', error);
  }
  return [...DATOS_INICIALES];
}

/** Trabajadores a los que se les puede asignar un incentivo (los mismos usuarios de la app). */
export function leerTrabajadores() {
  let lista = MOCK_USERS;
  try {
    const raw = localStorage.getItem('ts-employees'); // empleados registrados (ver AuthContext)
    const guardados = raw ? JSON.parse(raw) : null;
    if (Array.isArray(guardados) && guardados.length) lista = guardados;
  } catch {
    /* se usan solo los usuarios de prueba */
  }
  const vistos = new Set();
  return lista
    .filter((u) => u?.name && !vistos.has(u.name) && vistos.add(u.name))
    .map((u) => ({ nombre: u.name, cargo: CARGO_POR_ROL[u.role] || 'Empleado' }));
}

/** Fecha local de hoy en formato YYYY-MM-DD (toISOString usaría UTC y puede adelantar el día). */
export function hoyISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatearFecha(fecha) {
  if (!fecha) return '';
  const partes = fecha.split('-');
  if (partes.length !== 3) return fecha;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

export const etiquetaEstado = (estado) => (estado === 'confirmado' ? 'Confirmado' : 'Pendiente');
export const claseEstado = (estado) => (estado === 'confirmado' ? 'confirmed' : 'pending');
