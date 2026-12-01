import { useCallback, useMemo, useState } from 'react';
import {
  MESES_LABEL, MESES_VALUE, calcularKPIs,
  construirCSVResumen, descargarArchivo,
} from '../datos';

export default function useReportes({ onToast } = {}) {
  const [mesIndex, setMesIndex] = useState(MESES_VALUE.length - 1);
  const [taller, setTaller] = useState('todos');
  const [girando, setGirando] = useState(false);
  const [version, setVersion] = useState(0);

  const kpis = useMemo(
    () => calcularKPIs(mesIndex, taller),
    [mesIndex, taller, version]
  );

  const avisar = useCallback(msg => onToast?.(msg), [onToast]);

  const actualizar = useCallback(() => {
    setGirando(true);
    setTimeout(() => {
      setVersion(v => v + 1); // aquí iría el refetch al backend
      setGirando(false);
      avisar('Datos actualizados');
    }, 500);
  }, [avisar]);

  const descargar = useCallback(idDoc => {
    const periodo = `${MESES_LABEL[mesIndex]}-2026`;
    descargarArchivo(
      `${idDoc}_${periodo}.csv`,
      construirCSVResumen(taller),
      'text/csv;charset=utf-8;'
    );
    avisar('Descarga iniciada');
  }, [mesIndex, taller, avisar]);

  return {
    mesIndex, setMesIndex,
    taller, setTaller,
    girando, kpis,
    actualizar, descargar,
  };
}