/* =========================================================
   Configuración — asignar roles y registrar empleados
   Solo la ve quien tenga el permiso SETTINGS_MANAGE
   (la ruta ya está protegida en App.jsx).
   ========================================================= */
import { useState } from 'react';
import { CheckCircle2, Contact, UserPlus } from 'lucide-react';
import PageHeader from '../../../components/layout/PageHeader';
import Modal from '../../../components/ui/Modal';
import { ROLES } from '../../../config/roles';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { EmployeesProvider, useEmployees } from '../../../contexts/EmployeesContext';
import { ROLE_DESCRIPTIONS } from './roleDescriptions';
import EmployeeFormModal from './EmployeeFormModal';

/** "Camila Torres" → "CT" */
function getInitials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

/* ---------------------------------------------------------
   Tarjeta de un empleado: rol (select) + permisos del rol
   --------------------------------------------------------- */
function EmployeeCard({ employee, isSelf, onChangeRole, onViewProfile }) {
  const selectId = `role-${employee.id}`;
  const permissions = ROLE_DESCRIPTIONS[employee.role] ?? [];

  return (
    <article className="card flex gap-4 p-5">
      <span
        aria-hidden="true"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-sm font-bold text-indigo-600"
      >
        {getInitials(employee.name)}
      </span>

      <div className="min-w-0 flex-1">
        <h2 className="truncate font-semibold text-ink">{employee.name}</h2>
        <p className="truncate text-sm text-muted">{employee.position}</p>

        <label
          htmlFor={selectId}
          className="mt-4 block text-[11px] font-medium uppercase tracking-wide text-muted"
        >
          Rol asignado
        </label>
        <select
          id={selectId}
          className="field mt-1.5"
          value={employee.role}
          disabled={isSelf}
          onChange={(e) => onChangeRole(employee, e.target.value)}
        >
          {Object.values(ROLES).map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
        {isSelf && <p className="mt-1 text-xs text-muted">No puedes cambiar tu propio rol.</p>}

        <p className="mt-4 text-[11px] font-medium uppercase tracking-wide text-muted">
          Permisos de {employee.role}
        </p>
        <ul className="mt-2 space-y-2">
          {permissions.map((text) => (
            <li key={text} className="flex items-start gap-2 text-sm text-ink">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-500" aria-hidden="true" />
              <span>{text}</span>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => onViewProfile(employee)}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-indigo-600 transition hover:border-indigo-500 dark:text-indigo-400"
        >
          <Contact size={14} aria-hidden="true" />
          Ver perfil
        </button>
      </div>
    </article>
  );
}

/* ---------------------------------------------------------
   Modal con los datos del empleado
   --------------------------------------------------------- */
function ProfileModal({ employee, onClose }) {
  const rows = [
    ['Rol', employee?.role],
    ['Correo', employee?.email],
    ['Teléfono', employee?.phone],
    ['Área', employee?.area],
    ['Ubicación', employee?.location],
    ['Experiencia', employee?.experience],
  ];

  return (
    <Modal open={!!employee} title={employee?.name ?? 'Perfil'} onClose={onClose}>
      {employee && (
        <>
          <p className="mb-4 text-sm text-muted">{employee.position}</p>
          <dl className="space-y-3">
            {rows.map(([label, value]) => (
              <div key={label} className="rounded-lg border border-line bg-panel-alt px-4 py-2.5">
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="text-sm font-medium text-ink">{value || '—'}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </Modal>
  );
}

/* ---------------------------------------------------------
   Contenido de la página
   --------------------------------------------------------- */
function ConfiguracionContent() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { employees, changeRole, addEmployee } = useEmployees();

  const [formOpen, setFormOpen] = useState(false);
  const [profileOf, setProfileOf] = useState(null); // empleado que se está viendo

  const handleChangeRole = (employee, newRole) => {
    changeRole(employee.id, newRole);
    showToast(`Rol de ${employee.name} actualizado a ${newRole}`);
  };

  const handleAdd = (data) => {
    const result = addEmployee(data);
    if (result.ok) {
      setFormOpen(false);
      showToast(`${result.employee.name} fue registrado como ${result.employee.role}`);
    }
    return result; // el formulario muestra el error si lo hay
  };

  return (
    <>
      <PageHeader
        title="Configuración"
        description="Registra empleados y asigna el rol y los permisos que va a tener cada uno dentro del sistema."
      >
        <button type="button" className="btn-primary" onClick={() => setFormOpen(true)}>
          <UserPlus size={16} aria-hidden="true" />
          Registrar empleado
        </button>
      </PageHeader>

      <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
        {employees.map((employee) => (
          <EmployeeCard
            key={employee.id}
            employee={employee}
            isSelf={employee.id === user.id}
            onChangeRole={handleChangeRole}
            onViewProfile={setProfileOf}
          />
        ))}
      </div>

      {formOpen && <EmployeeFormModal onClose={() => setFormOpen(false)} onSubmit={handleAdd} />}
      <ProfileModal employee={profileOf} onClose={() => setProfileOf(null)} />
    </>
  );
}

export default function Configuracion() {
  return (
    <EmployeesProvider>
      <ConfiguracionContent />
    </EmployeesProvider>
  );
}
