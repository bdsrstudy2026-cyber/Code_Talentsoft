/**
 * @file useReloj.js
 * @description Hook que entrega la fecha/hora actual y la mantiene actualizada.
 *
 * Se usa en la pantalla de Marcación para mostrar el reloj en vivo y para
 * que `useTurno` recalcule las horas trabajadas cada segundo.
 */
import { useEffect, useState } from 'react';

/**
 * Devuelve un `Date` que se refresca cada segundo.
 *
 * Funcionamiento:
 *  1. Guarda la hora actual en el estado al montar el componente.
 *  2. Crea un `setInterval` de 1000 ms que actualiza ese estado.
 *  3. Al desmontar, limpia el intervalo para evitar fugas de memoria.
 *
 * @returns {Date} Fecha y hora actuales (cambia cada segundo).
 *
 * @example
 * const ahora = useReloj();
 * ahora.getHours(); // hora actual
 */
export default function useReloj() {
  const [ahora, setAhora] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setAhora(new Date()), 1000);
    // Limpieza: se detiene el reloj cuando el componente se desmonta.
    return () => clearInterval(id);
  }, []);

  return ahora;
}
