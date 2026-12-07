/* =========================================================
   App — mapa de rutas con protección por sesión y por permiso.

   Estructura:
     /login                        pública
     (RequireAuth)                 exige sesión
       (AppLayout)                 Navbar + contenido
         (RequirePermission)       exige el permiso del rol
           /, /usuario, /asistencia, /reportes, /reclutamiento/*, ...

   Para proteger una pantalla nueva: crea una <Route element={<RequirePermission
   permission={...} />}> y mete dentro su <Route>.
   ========================================================= */
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import { RequireAuth, RequirePermission } from './components/routing/RouteGuards';
import RecruitmentLayout from './components/recruitment/RecruitmentLayout';
import { PERMISSIONS as P } from './config/roles';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ModulePlaceholder from './pages/ModulePlaceholder';
import NotFound from './pages/NotFound';
import Vacantes from './pages/recruitment/Vacantes';
import Pipeline from './pages/recruitment/Pipeline';
import BancoCandidatos from './pages/recruitment/BancoCandidatos';
import EvaluacionTecnica from './pages/recruitment/EvaluacionTecnica';
import HistorialProceso from './pages/recruitment/HistorialProceso';
import Asistencia from './modules/procesos-administrativos/Asistencia';
import Calendario from './modules/Bienestar-salud/Calendario/Calendario';
import Usuarios from './modules/usuarios/Usuarios';
import Capacitacion from './modules/Bienestar-salud/Capacitacion/Capacitacion';
import Incentivos from './modules/Bienestar-salud/Incentivos/Incentivos';
import Salud from './modules/Bienestar-salud/Salud/Salud';
import Reportes from './modules/reportes/Reportes';
import Configuracion from './modules/registrar-personal/configuracion/Configuracion';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          {/* Dashboard: quien no tenga permiso (p. ej. Operario) es enviado a su pantalla inicial */}
          <Route element={<RequirePermission permission={P.DASHBOARD_VIEW} redirectToHome />}>
            <Route index element={<Dashboard />} />
          </Route>

          {/* Usuario: perfil + accesos a Capacitación, Salud e Incentivos */}
          <Route element={<RequirePermission permission={P.PROFILE_VIEW} />}>
            <Route path="usuario" element={<Usuarios />} />
            <Route path="usuario/capacitacion" element={<Capacitacion />} />
            <Route path="usuario/salud" element={<Salud />} />
            <Route path="usuario/incentivos" element={<Incentivos />} />
          </Route>

          {/* Asistencia */}
          <Route element={<RequirePermission permission={P.ATTENDANCE_VIEW} />}>
            <Route path="asistencia" element={<Asistencia />} />
          </Route>

          <Route element={<RequirePermission permission={P.REPORTS_VIEW} />}>
            <Route path="reportes" element={<Reportes />} />
          </Route>

          <Route element={<RequirePermission permission={P.EVENTS_VIEW} />}>
            <Route path="eventos" element={<Calendario />} />
          </Route>

          <Route element={<RequirePermission permission={P.SETTINGS_MANAGE} />}>
            <Route path="configuracion" element={<Configuracion />} />
          </Route>

          {/* Módulo de Reclutamiento */}
          <Route element={<RequirePermission permission={P.RECRUITMENT_VIEW} />}>
            <Route path="reclutamiento" element={<RecruitmentLayout />}>
              <Route index element={<Vacantes />} />
              <Route path="pipeline/:vacanteId?" element={<Pipeline />} />
              <Route path="banco" element={<BancoCandidatos />} />
              <Route path="evaluacion/:candidatoId?" element={<EvaluacionTecnica />} />
              <Route path="historial/:candidatoId?" element={<HistorialProceso />} />
              <Route path="*" element={<Navigate to="/reclutamiento" replace />} />
            </Route>
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}