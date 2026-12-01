/* =========================================================
   Textos que se muestran en la tarjeta de cada rol
   ("Permisos de ...").

   ⚠️ Esto es SOLO texto informativo para la pantalla.
   Lo que realmente permite o bloquea el acceso sigue
   siendo config/roles.js (ROLE_PERMISSIONS). Si allá cambia
   algo, actualiza también estos textos.
   ========================================================= */
import { ROLES } from "../../../config/roles";

export const ROLE_DESCRIPTIONS = {
  [ROLES.ADMIN]: [
    'Acceso total a todos los módulos del sistema',
    'Asignar roles y registrar empleados',
    'Consultar reportes, asistencia y eventos',
  ],

  [ROLES.RECRUITER]: [
    'Registrar nuevos candidatos y buscar candidatos anteriores',
    'Etiquetar candidatos por especialidad',
    'Programar y registrar entrevistas, y enviar recordatorios al candidato',
    'Registrar calificaciones y observaciones, y cambiar el estado del aspirante',
  ],

  [ROLES.PLANT_MANAGER]: [
    'Registrar evaluaciones de desempeño y dar seguimiento a metas e indicadores',
    'Identificar candidatos y ver el indicador de eficiencia por empleado',
    'Gestionar vacaciones: aprobar o rechazar solicitudes de permiso',
  ],

  [ROLES.SUPERVISOR]: [
    'Validar la asistencia de los operarios de su línea',
    'Consultar reportes del área',
    'Consultar eventos',
  ],

  [ROLES.OPERATOR]: [
    'Registrar su propia asistencia',
    'Consultar su historial de asistencia',
    'Registrar solicitudes de permiso',
    'Solicitar vacaciones',
  ],
};
