/* =========================================================
   PERMISOS DE ESCRITURA (CRUD) DE BIENESTAR Y SALUD

   Un único lugar para decidir qué rol puede CREAR / EDITAR / ELIMINAR
   en cada módulo. Todos los demás roles quedan en solo lectura.

   Para dar o quitar acceso basta con editar ROLES_ESCRITURA.
   (El rol sale de useAuth(), o sea del usuario con sesión iniciada.)
   ========================================================= */
import { ROLES } from '../../config/roles';
import { useAuth } from '../../contexts/AuthContext';

// [ROL] Quién puede escribir en cada módulo
export const ROLES_ESCRITURA = {
  calendario: [ROLES.ADMIN], //                      Solo Administrador
  capacitacion: [ROLES.ADMIN, ROLES.RECRUITER], //   Administrador y Reclutador
  salud: [ROLES.ADMIN], //                           Solo Administrador
  incentivos: [ROLES.ADMIN], //                      Solo Administrador
};

/**
 * true si el usuario actual puede crear/editar/eliminar en el módulo indicado
 * ('calendario' | 'capacitacion' | 'salud' | 'incentivos').
 */
export function usePermisoEscritura(modulo) {
  const { hasRole } = useAuth();
  return hasRole(...(ROLES_ESCRITURA[modulo] ?? []));
}
