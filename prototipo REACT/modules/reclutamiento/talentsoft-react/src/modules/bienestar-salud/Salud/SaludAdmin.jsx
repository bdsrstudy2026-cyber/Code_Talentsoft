/* =========================================================
   Salud Ocupacional — VISTA ADMINISTRATIVA

   [ROL: Solo Admin] Crear / editar / eliminar materiales.
   Salud.jsx solo monta este componente si el usuario es Administrador;
   además, los handlers que recibe por props vuelven a validar el rol.
   ========================================================= */
import { useRef, useState } from 'react';
import {
  ChevronDown,
  FileText,
  FolderOpen,
  Pencil,
  Plus,
  Send,
  User,
  Users,
} from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext';
import {
  DESTINATARIOS,
  destinatariosTexto,
  formatearFecha,
  hoyISO,
  normalizarDestinatarios,
} from './saludUtils';

const FORM_INICIAL = () => ({ asunto: '', fecha: hoyISO(), descripcion: '' });

/**
 * @param {object}   props
 * @param {object[]} props.materiales      todos los materiales publicados
 * @param {(m:object)=>boolean} props.onCrear      [ROL: Solo Admin] devuelve true si se guardó
 * @param {(m:object)=>boolean} props.onActualizar [ROL: Solo Admin]
 * @param {(id:number)=>Promise<boolean>} props.onEliminar [ROL: Solo Admin] true si se eliminó
 * @param {(id:number)=>void}   props.onVer        abre el detalle (solo lectura)
 * @param {()=>void}            props.onIrAConsulta
 */
export default function SaludAdmin({ materiales, onCrear, onActualizar, onEliminar, onVer, onIrAConsulta }) {
  const { showToast } = useToast();

  const [editandoId, setEditandoId] = useState(null); // null = creando
  const [form, setForm] = useState(FORM_INICIAL);
  const [seleccionados, setSeleccionados] = useState(['todos']);
  const [panelAbierto, setPanelAbierto] = useState(false);
  const [pdfKey, setPdfKey] = useState(0); // cambiar la key vacía el <input type="file">
  const pdfInputRef = useRef(null);

  const editando = editandoId !== null ? materiales.find((m) => m.id === editandoId) : null;

  /* ---------- Destinatarios ---------- */
  const alternarDestinatario = (valor, marcado) => {
    setSeleccionados((prev) => {
      if (valor === 'todos') return marcado ? ['todos'] : [];
      const sinTodos = prev.filter((v) => v !== 'todos');
      return marcado ? [...new Set([...sinTodos, valor])] : sinTodos.filter((v) => v !== valor);
    });
  };

  const resumenDestinatarios = seleccionados.length
    ? destinatariosTexto(seleccionados)
    : 'Seleccionar destinatarios';

  /* ---------- Formulario ---------- */
  const alCambiarForm = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const limpiarFormulario = () => {
    setEditandoId(null);
    setForm(FORM_INICIAL());
    setSeleccionados(['todos']);
    setPanelAbierto(false);
    setPdfKey((k) => k + 1);
  };

  const alLimpiar = (e) => {
    e.preventDefault(); // el estado de React es quien vacía los campos
    limpiarFormulario();
  };

  // [ROL: Solo Admin] Cargar un material en el formulario para editarlo
  const empezarEdicion = (material) => {
    setEditandoId(material.id);
    setForm({ asunto: material.asunto, fecha: material.fecha, descripcion: material.descripcion });
    setSeleccionados(material.destinatarios);
    setPanelAbierto(false);
    setPdfKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // [ROL: Solo Admin] Publicar (crear) o guardar cambios (editar)
  const guardarMaterial = (e) => {
    e.preventDefault();
    const archivo = pdfInputRef.current?.files?.[0];

    // Al crear el PDF es obligatorio; al editar es opcional (si no se elige, se conserva el actual).
    if (!editando && (!archivo || archivo.type !== 'application/pdf')) {
      showToast('Selecciona un archivo PDF.', 'error');
      return;
    }
    if (archivo && archivo.type !== 'application/pdf') {
      showToast('El archivo debe ser un PDF.', 'error');
      return;
    }
    if (!seleccionados.length) {
      showToast('Selecciona al menos un destinatario.', 'error');
      return;
    }

    const base = {
      asunto: form.asunto.trim(),
      descripcion: form.descripcion.trim(),
      fecha: form.fecha,
      destinatarios: normalizarDestinatarios(seleccionados),
    };

    const terminar = (pdfName, pdfData) => {
      const ok = editando
        ? onActualizar({ ...editando, ...base, pdfName, pdfData })
        : onCrear({ id: Date.now(), ...base, pdfName, pdfData });
      if (ok) {
        showToast(editando ? 'Material actualizado correctamente.' : 'Material publicado correctamente.');
        limpiarFormulario();
      }
    };

    if (archivo) {
      const lector = new FileReader();
      lector.onload = () => terminar(archivo.name, lector.result);
      lector.readAsDataURL(archivo);
    } else {
      terminar(editando.pdfName, editando.pdfData);
    }
  };

  const eliminar = async (id) => {
    const eliminado = await onEliminar(id); // false si el usuario canceló
    if (eliminado && id === editandoId) limpiarFormulario();
  };

  return (
    <section>
      <div className="admin-header">
        <div>
          <h2>Administrar salud ocupacional</h2>
          <p>Crea, edita o elimina materiales y selecciona a quiénes estarán dirigidos.</p>
        </div>
        <button type="button" className="secondary-btn" onClick={onIrAConsulta}>
          <User aria-hidden="true" /> Vista trabajador
        </button>
      </div>

      <div className="admin-grid">
        {/* ----- [ROL: Solo Admin] Crear / editar material ----- */}
        <section className="admin-card">
          <div className="admin-card-title">
            <div className="mini-icon">{editando ? <Pencil aria-hidden="true" /> : <Plus aria-hidden="true" />}</div>
            <div>
              <h3>{editando ? 'Editar material' : 'Crear material'}</h3>
              <p>
                {editando
                  ? 'Modifica los datos; el PDF actual se conserva si no subes uno nuevo.'
                  : 'Publica ejercicios, pausas activas o recomendaciones.'}
              </p>
            </div>
          </div>

          <form className="admin-form" onSubmit={guardarMaterial} onReset={alLimpiar}>
            <div className="form-group">
              <label htmlFor="asunto">Asunto</label>
              <input
                type="text"
                id="asunto"
                name="asunto"
                maxLength={100}
                required
                placeholder="Ej. Pausas activas - Jornada laboral"
                value={form.asunto}
                onChange={alCambiarForm}
              />
            </div>

            <div className="form-group">
              <label htmlFor="fecha">Fecha</label>
              <input type="date" id="fecha" name="fecha" required value={form.fecha} onChange={alCambiarForm} />
            </div>

            <div className="form-group full-width">
              <label htmlFor="descripcion">Descripción</label>
              <textarea
                id="descripcion"
                name="descripcion"
                rows={5}
                maxLength={500}
                required
                placeholder="Describe brevemente el material o actividad..."
                value={form.descripcion}
                onChange={alCambiarForm}
              />
            </div>

            <div className="form-group full-width">
              <label>Destinatarios</label>
              <div className="destinatarios-box">
                <button
                  type="button"
                  className={`destinatarios-toggle${panelAbierto ? ' open' : ''}`}
                  aria-expanded={panelAbierto}
                  onClick={() => setPanelAbierto((abierto) => !abierto)}
                >
                  <span>
                    <Users aria-hidden="true" /> <span>{resumenDestinatarios}</span>
                  </span>
                  <ChevronDown className="destinatarios-chevron" aria-hidden="true" />
                </button>

                {panelAbierto && (
                  <div className="destinatarios-panel">
                    {DESTINATARIOS.map(({ value, label }) => (
                      <label className="destinatario-option" key={value}>
                        <input
                          type="checkbox"
                          name="destinatario"
                          value={value}
                          checked={seleccionados.includes(value)}
                          onChange={(e) => alternarDestinatario(value, e.target.checked)}
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                )}
                <small>Selecciona uno o varios destinatarios. La lista se puede plegar.</small>
              </div>
            </div>

            <div className="form-group full-width">
              <label htmlFor="pdf">PDF con ejercicios o material</label>
              <input
                type="file"
                id="pdf"
                key={pdfKey}
                ref={pdfInputRef}
                accept="application/pdf"
                required={!editando}
              />
              <small>
                <FileText aria-hidden="true" />{' '}
                {editando ? `PDF actual: ${editando.pdfName}` : 'Selecciona un archivo PDF.'}
              </small>
            </div>

            <div className="form-actions full-width">
              <button type="reset" className="secondary-btn">
                {editando ? 'Cancelar edición' : 'Limpiar'}
              </button>
              <button type="submit" className="primary-btn">
                <Send aria-hidden="true" /> {editando ? 'Guardar cambios' : 'Publicar material'}
              </button>
            </div>
          </form>
        </section>

        {/* ----- Materiales publicados: Ver / [ROL: Solo Admin] Editar / Eliminar ----- */}
        <section className="admin-card admin-list-card">
          <div className="admin-card-title">
            <div className="mini-icon">
              <FolderOpen aria-hidden="true" />
            </div>
            <div>
              <h3>Materiales publicados</h3>
              <p>Consulta, edita o elimina lo ya publicado.</p>
            </div>
          </div>

          <div className="admin-list">
            {materiales.length === 0 ? (
              <div className="empty-state">
                <FileText aria-hidden="true" />
                <h3>No hay materiales publicados</h3>
                <p>Crea el primero desde el formulario.</p>
              </div>
            ) : (
              materiales.map((material) => (
                <article key={material.id} className="admin-item">
                  <div>
                    <h4>{material.asunto}</h4>
                    <p>
                      {formatearFecha(material.fecha)} · {destinatariosTexto(material.destinatarios)}
                    </p>
                    <small>{material.pdfName}</small>
                  </div>
                  <div className="admin-actions">
                    <span className="status published">Publicado</span>
                    <button type="button" className="secondary-btn" onClick={() => onVer(material.id)}>
                      Ver
                    </button>
                    {/* [ROL: Solo Admin] Editar / Eliminar */}
                    <button type="button" className="secondary-btn" onClick={() => empezarEdicion(material)}>
                      Editar
                    </button>
                    <button type="button" className="secondary-btn" onClick={() => eliminar(material.id)}>
                      Eliminar
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </div>
    </section>
  );
}
