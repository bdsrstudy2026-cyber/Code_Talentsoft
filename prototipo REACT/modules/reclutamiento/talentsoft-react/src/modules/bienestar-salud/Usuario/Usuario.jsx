import React, { useState } from 'react';
import Capacitacion from '../Capacitacion/Capacitacion';
import Salud from '../Salud/Salud';
import Incentivos from '../Incentivos/Incentivos';
import './Usuario.css';

const SUBMODULOS_USUARIO = [
  {
    id: 'capacitacion',
    iconoClass: 'bx-book-open',
    titulo: 'Capacitación',
    descripcion: 'Accede a videos, documentos, sesiones en vivo y evaluaciones disponibles.',
    storageKey: 'capacitacionVideos',
    etiquetaContador: (items) =>
      `${items.length} ${items.length === 1 ? 'video' : 'videos'}`
  },
  {
    id: 'salud',
    iconoClass: 'bx-plus-medical',
    titulo: 'Salud Ocupacional',
    descripcion: 'Consulta materiales, pausas activas y recomendaciones dirigidas al personal.',
    storageKey: 'talentsoft_salud_ocupacional',
    etiquetaContador: (items) =>
      `${items.length} ${items.length === 1 ? 'material' : 'materiales'}`
  },
  {
    id: 'incentivos',
    iconoClass: 'bx-gift',
    titulo: 'Incentivos',
    descripcion: 'Revisa los reconocimientos asignados y confirma su recepción con tu firma.',
    storageKey: 'talentsoft_incentivos',
    etiquetaContador: (items) =>
      `${items.length} ${items.length === 1 ? 'incentivo' : 'incentivos'}`
  }
];

function leerCantidadGuardada(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

export default function Usuario() {
  // null muestra el hub principal de Usuario; 'capacitacion' | 'salud' | 'incentivos' abre el submódulo
  const [submoduloActivo, setSubmoduloActivo] = useState(null);

  const volverAlMenuUsuario = () => {
    setSubmoduloActivo(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (submoduloActivo === 'capacitacion') {
    return <Capacitacion onBackToUser={volverAlMenuUsuario} />;
  }

  if (submoduloActivo === 'salud') {
    return <Salud onBackToUser={volverAlMenuUsuario} />;
  }

  if (submoduloActivo === 'incentivos') {
    return <Incentivos onBackToUser={volverAlMenuUsuario} />;
  }

  const contadores = {
    capacitacion: leerCantidadGuardada('capacitacionVideos'),
    salud: leerCantidadGuardada('talentsoft_salud_ocupacional'),
    incentivos: leerCantidadGuardada('talentsoft_incentivos')
  };

  return (
    <div className="usuario-hub">
      <div className="usuario-header">
        <span className="usuario-kicker">MÓDULO DE USUARIO</span>
        <h1>Panel de Usuario</h1>
        <p className="usuario-descripcion">
          Selecciona una sección para gestionar tus recursos de capacitación, salud ocupacional e incentivos.
        </p>
      </div>

      <div className="usuario-tarjetas">
        {SUBMODULOS_USUARIO.map((mod) => {
          const total = contadores[mod.id] ?? 0;
          const textoContador =
            mod.id === 'capacitacion'
              ? `${total} ${total === 1 ? 'video' : 'videos'}`
              : mod.id === 'salud'
              ? `${total} ${total === 1 ? 'material' : 'materiales'}`
              : `${total} ${total === 1 ? 'incentivo' : 'incentivos'}`;

          return (
            <article
              key={mod.id}
              className="usuario-tarjeta"
              onClick={() => {
                setSubmoduloActivo(mod.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <div className="usuario-tarjeta-top">
                <div className="usuario-icono">
                  <i className={`bx ${mod.iconoClass}`}></i>
                </div>
                <span className="usuario-badge">{textoContador}</span>
              </div>

              <h2>{mod.titulo}</h2>
              <p>{mod.descripcion}</p>

              <span className="usuario-ver-mas">
                Abrir {mod.titulo.toLowerCase()} <i className="bx bx-right-arrow-alt"></i>
              </span>
            </article>
          );
        })}
      </div>
    </div>
  );
}