/* =========================================================
   EmployeeFormModal — formulario para registrar un empleado
   Se monta solo cuando está abierto, así el formulario
   siempre empieza vacío.
   ========================================================= */
import { useState } from 'react';
import Modal from "../../../components/ui/Modal";
import { ROLES } from "../../../config/roles";

const EMPTY_FORM = {
  name: '',
  email: '',
  position: '',
  area: '',
  phone: '',
  password: '',
  role: ROLES.OPERATOR,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

export default function EmployeeFormModal({ onClose, onSubmit }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined })); // limpia el error del campo
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Escribe el nombre completo.';
    if (!form.email.trim()) next.email = 'Escribe el correo.';
    else if (!EMAIL_REGEX.test(form.email.trim())) next.email = 'El correo no es válido.';
    if (!form.position.trim()) next.position = 'Escribe el cargo.';
    if (!form.area.trim()) next.area = 'Escribe el área.';
    if (form.password.length < 8) next.password = 'La contraseña debe tener mínimo 8 caracteres.';
    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validate();
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    const result = onSubmit(form); // { ok } | { ok:false, error }
    if (!result.ok) setErrors({ email: result.error });
  };

  return (
    <Modal open title="Registrar empleado" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field id="emp-name" label="Nombre completo" error={errors.name}>
          <input
            id="emp-name"
            name="name"
            className="field"
            value={form.name}
            onChange={handleChange}
            placeholder="Ej: Juliana Rojas"
            autoComplete="off"
          />
        </Field>

        <Field id="emp-email" label="Correo" error={errors.email}>
          <input
            id="emp-email"
            name="email"
            type="email"
            className="field"
            value={form.email}
            onChange={handleChange}
            placeholder="nombre@talentsoft.com"
            autoComplete="off"
          />
        </Field>
        <Field id="emp-password" label="Contraseña" error={errors.password}>
  <input
    id="emp-password"
    name="password"
    type="password"
    className="field"
    value={form.password}
    onChange={handleChange}
    placeholder="Mínimo 8 caracteres"
    autoComplete="new-password"
  />
</Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="emp-position" label="Cargo" error={errors.position}>
            <input
              id="emp-position"
              name="position"
              className="field"
              value={form.position}
              onChange={handleChange}
              placeholder="Ej: Operaria de corte"
            />
          </Field>
          <Field id="emp-area" label="Área" error={errors.area}>
            <input
              id="emp-area"
              name="area"
              className="field"
              value={form.area}
              onChange={handleChange}
              placeholder="Ej: Confección"
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="emp-phone" label="Teléfono (opcional)">
            <input
              id="emp-phone"
              name="phone"
              type="tel"
              className="field"
              value={form.phone}
              onChange={handleChange}
              placeholder="+57 300 000 0000"
            />
          </Field>
          <Field id="emp-role" label="Rol">
            <select id="emp-role" name="role" className="field" value={form.role} onChange={handleChange}>
              {Object.values(ROLES).map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary">
            Registrar
          </button>
        </div>
      </form>
    </Modal>
  );
}
