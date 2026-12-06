# TalentSoft

Sistema web de gestión de talento humano enfocado en reclutamiento, asistencia y bienestar del personal. Interfaz 100 % en español, con modo claro/oscuro y una única paleta visual (naranja `#ff5722` sobre panel slate oscuro) compartida por todos los módulos.

Proyecto académico del SENA (programa Análisis y Desarrollo de Software, ADSO), desarrollado para **Dimon's Style**, una microempresa del sector confección, con el fin de digitalizar su gestión administrativa y de talento humano.

> **Demo:** [https://bdsrstudy2026-cyber.github.io/Code_Talentsoft/](https://bdsrstudy2026-cyber.github.io/Code_Talentsoft/) · **Documentación:** [Docs_TalentSoft](https://github.com/bdsrstudy2026-cyber/Docs_TalentSoft)

---

## Capturas

| Login | Dashboard | Pipeline de reclutamiento |
| --- | --- | --- |
| ![Login](docs/img/login.JPG) | ![Dashboard](docs/img/dashboard.JPG) | ![Pipeline](docs/img/pipeline.JPG) |

| Vacantes | Banco de candidatos | Evaluación técnica |
| --- | --- | --- |
| ![Vacantes](docs/img/Vacantes.JPG) | ![Banco de candidatos](docs/img/Banco_candidatos.JPG) | ![Evaluación técnica](docs/img/Evaluacion_tecnica.JPG) |

| Historial del proceso | Reportes | Modo claro / oscuro |
| --- | --- | --- |
| ![Historial](docs/img/Historial_proceso.JPG) | ![Reportes](docs/img/Reportes.JPG) | ![Modo claro](docs/img/Mod_claro.JPG) ![Modo oscuro](docs/img/Mod_oscuro.JPG) |

---

## Módulos

TalentSoft se organiza en 4 áreas:

| # | Módulo | Qué incluye |
| --- | --- | --- |
| 1 | **Registrar personal** | Registro de empleados, datos personales y contractuales, historial laboral y roles |
| 2 | **Procesos administrativos** | Asistencia (entradas/salidas), solicitud de permisos, gestión de vacaciones, horas extra y alertas de vencimiento de contrato |
| 3 | **Reclutamiento y selección** | Banco de candidatos, gestión de vacantes, pipeline de selección (Kanban), evaluación técnica e historial de procesos |
| 4 | **Gestión del bienestar laboral** | Salud ocupacional, evaluación de desempeño, incentivos y bonos, capacitaciones y eventos institucionales |

Además incluye login con sesión por roles, dashboard, calendario, reportes con gráficos y exportación a CSV, y configuración (usuarios, roles y permisos).

---

## Tecnologías

| Capa | Tecnología |
| --- | --- |
| Frontend (actual) | React, JavaScript, CSS (datos simulados con `mockApi`, ver "Estado de la integración") |
| Prototipo inicial | HTML5, CSS3, JavaScript |
| Backend | Python (programación orientada a objetos) |
| Base de datos | MySQL 8: 29 tablas, vistas, procedimientos almacenados, triggers y roles (`sql/talentsoftV.sql`) |
| Control de versiones | Git y GitHub (flujo con ramas y pull requests) |
| Despliegue | GitHub Pages |

---

## Estructura del repositorio

```
Code_Talentsoft/
├── prototipo HTML/      # Prototipo funcional en HTML, CSS y JS (+ Backend/ en Python)
├── prototipo REACT/     # Aplicación en React
│   └── modules/reclutamiento/talentsoft-react/   # Proyecto React (package.json, src/)
├── sql/                 # Scripts de la base de datos (talentsoftV.sql)
└── README.md
```

> **Nota:** el prototipo HTML se conserva como referencia del diseño. La aplicación vigente es la de `prototipo REACT/modules/reclutamiento/talentsoft-react/`.

---

## Estado de la integración

| Parte | Estado |
| --- | --- |
| Interfaz en React (login, roles, módulos) | Implementada y desplegada en GitHub Pages |
| Datos del frontend | Simulados en memoria (`services/mockApi.js`, `data/`) |
| Esquema SQL | Diseñado e implementado en `sql/talentsoftV.sql` |
| Backend en Python | Desarrollado, aún no conectado al frontend |

La siguiente fase es reemplazar los datos simulados por llamadas al backend y a la base de datos. Nota: el esquema SQL define 4 roles (jefe, administrador, empleado, entrevistador) y el frontend usa 5 (administrador, reclutador, jefe de planta, supervisor, operario); se unificarán al conectar ambas partes.

---

## Cómo ejecutarlo

### Frontend (React)

```bash
cd "prototipo REACT/modules/reclutamiento/talentsoft-react"
npm install
npm run dev
```

Abre en tu navegador la dirección local que muestra la terminal, por ejemplo `http://localhost:5173/`.

### Base de datos

Requiere **MySQL 8** (se probó con MySQL Workbench).

1. Abre `sql/talentsoftV.sql` en MySQL Workbench.
2. Ejecútalo completo con el usuario `root`. El script crea los usuarios y roles del módulo de procesos administrativos.

> **Advertencia:** el script elimina y vuelve a crear la base de datos `TalentSoft_Taller`. No lo ejecutes sobre una base con datos que quieras conservar.

El script se organiza por módulos, en este orden: registrar personal, procesos administrativos, reclutamiento y selección, y bienestar laboral. Incluye 12 tablas de catálogo y 17 tablas del modelo, datos de prueba sintéticos, vistas, procedimientos almacenados, triggers, permisos por rol y las contraseñas guardadas con hash SHA2-256.

### Backend (Python)

```bash
cd "prototipo HTML/Backend"
python main.py
```

### Backend (Python)

El backend está escrito en Python con programación orientada a objetos y está en `prototipo HTML/Backend`. Por ahora trabaja con datos sintéticos y aún no está conectado al frontend. Sus instrucciones de ejecución se documentarán cuando se integre con la base de datos.

---

## Roles y cuentas de prueba

La contraseña de todas las cuentas demo es `Talentsoft2026`.

| Rol | Usuario |
| --- | --- |
| Administrador | `admin@talentsoft.com` |
| Reclutador | `entrevistador@talentsoft.com` |
| Jefe de Planta | `jefe@talentsoft.com` |
| Supervisor | `supervisor@talentsoft.com` |
| Operario | `empleado@talentsoft.com` |

Son cuentas de demostración con datos simulados; no contienen información real.

---

## Flujo de trabajo con Git

- `main`: versión estable, solo recibe cambios revisados.
- `develop`: integración del trabajo del equipo.
- `feature/*`: una rama por módulo o funcionalidad (por ejemplo `feature/react-reclutamiento`).

Cada cambio entra por pull request a `develop` y, cuando todo funciona, se pasa a `main`. Los mensajes de commit siguen el formato `feat:`, `fix:`, `refactor:` y `docs:`.

---

## Equipo de desarrollo

| Integrante | Aporte |
| --- | --- |
| **Brayan Dario Sierra Ramírez** (líder) | Módulo 3: Reclutamiento y selección; login, navbar y sistema de diseño; backend en Python; gestión del repositorio y documentación |
| David Steven Castro Garavito | Módulo 1: Registrar personal |
| Danier Felipe Herrera | Módulo 2: Procesos administrativos |
| Santiago Peña Bermúdez | Módulo 4: Gestión del bienestar laboral |

---

## Documentación

La documentación técnica está en el repositorio [Docs_TalentSoft](https://github.com/bdsrstudy2026-cyber/Docs_TalentSoft), organizada en 4 fases: análisis y requisitos, diseño y especificación, base de datos y modelado, y despliegue.

## Estado del proyecto

Proyecto en desarrollo como parte de la formación en el SENA (ADSO).