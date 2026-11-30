/* =========================================================
   EmployeesContext — lista de empleados y sus roles
   (usado por la pantalla Configuración).

   Uso:
     const { employees, changeRole, addEmployee } = useEmployees();
     changeRole(5, ROLES.SUPERVISOR);
     const res = addEmployee({ name, email, position, area, phone, role });
     // res → { ok: true } o { ok: false, error: '...' }

   Los datos arrancan de MOCK_USERS (sin contraseña) y se guardan en
   localStorage para que un F5 no borre los cambios durante el desarrollo.
   Cuando exista backend, estas funciones se reemplazan por peticiones HTTP.
   ========================================================= */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { MOCK_USERS } from '../data/mockUsers';
import { ROLES } from '../config/roles';

const EmployeesContext = createContext(null);
const STORAGE_KEY = 'ts-employees';
const VALID_ROLES = Object.values(ROLES);

/** Lista inicial: los usuarios de prueba, pero SIN la contraseña. */
function getInitialEmployees() {
  return MOCK_USERS.map((u) => {
    // eslint-disable-next-line no-unused-vars
    const { password, ...publicData } = u;
    return publicData;
  });
}

/** Lee la lista guardada (si existe) y corrige roles que ya no existan. */
function readEmployees() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const list = JSON.parse(raw);
      if (Array.isArray(list) && list.length > 0) {
        return list.map((e) => ({
          ...e,
          role: VALID_ROLES.includes(e.role) ? e.role : ROLES.OPERATOR,
        }));
      }
    }
  } catch {
    /* almacenamiento bloqueado o JSON dañado: se usa la lista inicial */
  }
  return getInitialEmployees();
}

export function EmployeesProvider({ children }) {
  const [employees, setEmployees] = useState(readEmployees);

  // Guarda cada cambio.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
    } catch {
      /* se ignora */
    }
  }, [employees]);

  /** Cambia el rol de un empleado. */
  const changeRole = useCallback((id, role) => {
    if (!VALID_ROLES.includes(role)) return;
    setEmployees((list) => list.map((e) => (e.id === id ? { ...e, role } : e)));
  }, []);

  /** Registra un empleado nuevo. Devuelve { ok } o { ok:false, error }. */
  const addEmployee = useCallback(
    (data) => {
      const email = data.email.trim().toLowerCase();

      if (employees.some((e) => e.email.toLowerCase() === email)) {
        return { ok: false, error: 'Ya existe un empleado con ese correo.' };
      }

      const nextId = employees.reduce((max, e) => Math.max(max, e.id), 0) + 1;
      const newEmployee = {
        id: nextId,
        email,
        password: data.password,
        name: data.name.trim(),
        role: data.role,
        position: data.position.trim(),
        area: data.area.trim(),
        phone: data.phone.trim(),
        location: '',
        experience: '',
        skills: [],
        about: '',
      };

      setEmployees((list) => [...list, newEmployee]);
      return { ok: true, employee: newEmployee };
    },
    [employees],
  );

  const value = useMemo(
    () => ({ employees, changeRole, addEmployee }),
    [employees, changeRole, addEmployee],
  );

  return <EmployeesContext.Provider value={value}>{children}</EmployeesContext.Provider>;
}

export function useEmployees() {
  const ctx = useContext(EmployeesContext);
  if (!ctx) throw new Error('useEmployees debe usarse dentro de <EmployeesProvider>.');
  return ctx;
}
