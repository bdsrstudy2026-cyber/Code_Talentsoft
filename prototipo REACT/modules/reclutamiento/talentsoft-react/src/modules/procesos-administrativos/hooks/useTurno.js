/**
 * @file useTurno.js
 * @description Lógica de marcación del empleado: entrada, break, reunión y salida.
 *
 * Resumen:
 *  - El turno se guarda en `localStorage` por usuario, así no se pierde al
 *    recargar la página, y se reinicia solo si ya es otro día.
 *  - Las horas trabajadas se calculan de verdad: el tiempo que el empleado
 *    pasa en break o reunión NO se suma.
 *  - Aún no hay backend: todo el estado vive en el navegador.
 */
import { useEffect, useState } from 'react';

/** Meta de horas de trabajo por día (se usa para calcular el porcentaje). */
export const META_HORAS_DIA = 8;

/**
 * Hora actual formateada en español de Colombia (ej: "02:35:10 p. m.").
 * Es la que se muestra en el registro del turno.
 * @returns {string}
 */
const obtenerHora = () =>
  new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

/**
 * Fecha de hoy en formato AAAA-MM-DD (el locale 'en-CA' lo entrega así).
 * Sirve para saber si el turno guardado pertenece al día de hoy.
 * @returns {string}
 */
const obtenerFechaHoy = () => new Date().toLocaleDateString('en-CA');

/**
 * Estado inicial de un turno vacío.
 *
 * @typedef {Object} Turno
 * @property {string} fecha                 Día del turno (AAAA-MM-DD).
 * @property {Array<{titulo: string, hora: string}>} log  Marcaciones del día (la más reciente primero).
 * @property {?{log: Array, segundosTrabajados: number}} logRespaldo  Copia previa a la salida, para poder deshacerla.
 * @property {boolean} entradaRegistrada    true si ya marcó entrada y el turno sigue abierto.
 * @property {boolean} turnoFinalizado      true si ya marcó salida.
 * @property {'ninguna'|'trabajando'|'break'|'reunion'} actividad  Qué está haciendo ahora.
 * @property {?number} actividadInicio      Momento (ms) en que empezó la actividad actual.
 * @property {number} segundosTrabajados    Segundos ya acumulados de tramos cerrados.
 *
 * @returns {Turno}
 */
const turnoPorDefecto = () => ({
  fecha: obtenerFechaHoy(),
  log: [],
  logRespaldo: null,
  entradaRegistrada: false,
  turnoFinalizado: false,
  actividad: 'ninguna', // 'ninguna' | 'trabajando' | 'break' | 'reunion'
  actividadInicio: null,
  segundosTrabajados: 0,
});

/**
 * Lee el turno guardado en `localStorage`.
 * Solo lo reutiliza si es válido y es de HOY; en cualquier otro caso
 * (no existe, está corrupto o es de otro día) devuelve un turno vacío.
 *
 * @param {string} storageKey Clave de almacenamiento del usuario.
 * @returns {Turno}
 */
function cargarTurno(storageKey) {
  try {
    const guardado = JSON.parse(localStorage.getItem(storageKey));
    if (guardado && Array.isArray(guardado.log) && guardado.fecha === obtenerFechaHoy()) {
      return guardado;
    }
  } catch {
    /* dato corrupto o almacenamiento bloqueado: se arranca de cero */
  }
  return turnoPorDefecto();
}

/**
 * Calcula los segundos trabajados hasta este momento.
 * Si el empleado está trabajando, suma el tramo que sigue abierto
 * (desde `actividadInicio` hasta ahora); si está en pausa, no suma nada extra.
 *
 * @param {Turno} t Turno actual.
 * @returns {number} Segundos trabajados.
 */
function segundosCerrados(t) {
  if (t.actividad === 'trabajando' && t.actividadInicio) {
    return t.segundosTrabajados + (Date.now() - t.actividadInicio) / 1000;
  }
  return t.segundosTrabajados;
}

/**
 * Hook principal de la marcación.
 *
 * @param {number} ahora  Hora actual en milisegundos (viene de `useReloj`);
 *                        al cambiar cada segundo, refresca las horas en pantalla.
 * @param {string|number} userId  Id del usuario; separa el turno de cada persona en `localStorage`.
 *
 * @returns {Object} API del hook:
 *   - turno {Turno}: estado completo del turno.
 *   - horas {number}: horas trabajadas hoy (decimal, ej. 3.5).
 *   - porcentaje {number}: avance frente a la meta diaria (0–100).
 *   - enPausa {boolean}: true si está en break o reunión.
 *   - entrada(): inicia el turno.
 *   - pausa(tipo): inicia un break o una reunión ('break' | 'reunion').
 *   - volverAlTrabajo(): termina la pausa y retoma el trabajo.
 *   - salida(): cierra el turno.
 *   - deshacerSalida(): reabre el turno si la salida fue un error.
 */
export default function useTurno(ahora, userId) {
  const storageKey = `ts-asistencia-turno-${userId}`;
  const [turno, setTurno] = useState(() => cargarTurno(storageKey));

  // Cada vez que el turno cambia, se guarda en localStorage.
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(turno));
    } catch {
      /* se ignora */
    }
  }, [turno, storageKey]);

  /** Registra la ENTRADA: reinicia el turno y empieza a contar horas. */
  const entrada = () =>
    setTurno({
      ...turnoPorDefecto(),
      entradaRegistrada: true,
      actividad: 'trabajando',
      actividadInicio: Date.now(),
      log: [{ titulo: 'Entrada', hora: obtenerHora() }],
    });

  /**
   * Inicia una PAUSA (break o reunión).
   * Primero "cierra" el tramo trabajado hasta ahora, así el tiempo de la
   * pausa no se cuenta como trabajo.
   * @param {'break'|'reunion'} tipo
   */
  const pausa = (tipo) =>
    setTurno((p) => ({
      ...p,
      segundosTrabajados: segundosCerrados(p),
      actividad: tipo,
      actividadInicio: Date.now(),
      log: [
        { titulo: tipo === 'break' ? 'Break / Almuerzo' : 'Reunión / Capacitación', hora: obtenerHora() },
        ...p.log,
      ],
    }));

  /** Termina el break/reunión y vuelve a contar horas de trabajo. */
  const volverAlTrabajo = () =>
    setTurno((p) => ({
      ...p,
      segundosTrabajados: segundosCerrados(p),
      actividad: 'trabajando',
      actividadInicio: Date.now(),
      log: [
        { titulo: p.actividad === 'break' ? 'Fin de break' : 'Fin de reunión', hora: obtenerHora() },
        ...p.log,
      ],
    }));

  /**
   * Registra la SALIDA y finaliza el turno.
   * Antes de cerrar guarda una copia (`logRespaldo`) para poder deshacerla.
   */
  const salida = () =>
    setTurno((p) => {
      const segundos = segundosCerrados(p);
      return {
        ...p,
        segundosTrabajados: segundos,
        log: [{ titulo: 'Salida', hora: obtenerHora() }, ...p.log],
        logRespaldo: { log: p.log, segundosTrabajados: segundos },
        entradaRegistrada: false,
        turnoFinalizado: true,
        actividad: 'ninguna',
        actividadInicio: null,
      };
    });

  /**
   * Deshace la salida: restaura el registro y los segundos anteriores a la
   * salida y reanuda el trabajo (útil si se marcó salida por error).
   */
  const deshacerSalida = () =>
    setTurno((p) => ({
      ...p,
      ...(p.logRespaldo
        ? { log: p.logRespaldo.log, segundosTrabajados: p.logRespaldo.segundosTrabajados, logRespaldo: null }
        : {}),
      turnoFinalizado: false,
      entradaRegistrada: true,
      actividad: 'trabajando',
      actividadInicio: Date.now(),
    }));

  // ---- Valores calculados (se recalculan en cada render, o sea cada segundo) ----

  // Segundos del tramo de trabajo que sigue abierto (0 si está en pausa o sin turno).
  const enCurso =
    turno.actividad === 'trabajando' && turno.actividadInicio
      ? Math.max(0, (ahora - turno.actividadInicio) / 1000)
      : 0;
  const horas = (turno.segundosTrabajados + enCurso) / 3600;
  const porcentaje = Math.min(100, Math.round((horas / META_HORAS_DIA) * 100));
  const enPausa = turno.actividad === 'break' || turno.actividad === 'reunion';

  return { turno, horas, porcentaje, enPausa, entrada, pausa, volverAlTrabajo, salida, deshacerSalida };
}
