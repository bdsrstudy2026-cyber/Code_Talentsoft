# TalentSoft

Sistema web de gestión de talento humano enfocado en reclutamiento, asistencia y bienestar del personal. Interfaz 100 % en español, con modo claro/oscuro y una única paleta visual (naranja `#ff5722` sobre panel slate oscuro) compartida por todos los módulos.

Proyecto académico del SENA (programa Análisis y Desarrollo de Software, ADSO), desarrollado para **Dimon's Style**, una microempresa del sector confección, con el fin de digitalizar su gestión administrativa y de talento humano.

> **Demo:** [https://bdsrstudy2026-cyber.github.io/Code_Talentsoft/](https://bdsrstudy2026-cyber.github.io/Code_Talentsoft/) · **Documentación:** [Docs_TalentSoft](https://github.com/bdsrstudy2026-cyber/Docs_TalentSoft)

---

## Capturas

<!-- Sube las imágenes a docs/img/ y reemplaza los nombres -->
| Login | Dashboard | Pipeline de reclutamiento |
| --- | --- | --- |
| ![Login](docs/img/login.JPG) | ![Dashboard](docs/img/dashboard.JPG) | ![Pipeline](docs/img/pipeline.JPG) |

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
| Base de datos | SQL relacional (`sql/talentsoftV.sql`) |
| Control de versiones | Git y GitHub (flujo con ramas y pull requests) |
| Despliegue | GitHub Pages _(pendiente para React)_ |

---

## Estructura del repositorio

```
Code_Talentsoft/
├── prototipo HTML/      # Prototipo funcional en HTML, CSS y JS (+ Backend/ en Python)
├── prototipo REACT/     # Aplicación en React (carpeta modules/ con cada módulo)
├── sql/                 # Scripts de la base de datos (talentsoftV.sql)
└── README.md
```

> **Nota:** el prototipo HTML se conserva como referencia del diseño. La aplicación vigente es la de `prototipo REACT/`.

---

## Estado de la integración

| Parte | Estado |
| --- | --- |
| Interfaz en React (login, roles, módulos) | Implementada |
| Datos del frontend | Simulados en memoria (`services/mockApi.js`, `data/`) |
| Esquema SQL | Diseñado en `sql/talentsoftV.sql` |
| Backend en Python | Desarrollado, pendiente de conectar con el frontend <!-- COMPLETAR: confirma si ya está conectado --> |

La siguiente fase es reemplazar los datos simulados por llamadas al backend y a la base de datos.

---

## Cómo ejecutarlo

### Frontend (React)

```bash
cd "prototipo REACT/modules/reclutamiento/talentsoft-react"
npm install
npm run dev
## Abre en tu navegador la dirección local que muestra la terminal, 
## por ejemplo http://localhost:5173/.
```

### Base de datos

1. Crea una base de datos vacía en tu motor SQL.
2. Ejecuta el script `sql/talentsoftV.sql`.

<!-- COMPLETAR: motor usado (MySQL, PostgreSQL, SQLite...) y número de tablas -->

### Backend (Python)

```bash
cd "prototipo HTML/Backend"
python main.py
```

<!-- COMPLETAR: archivo de entrada, versión de Python y dependencias -->

---

## Roles y cuentas de prueba

| Rol | Usuario | Contraseña |
| --- | --- | --- |
| Administrador | _admin@talentsoft.com_ | _Talentsoft2026_ |
| Reclutador | _entrevistador@talentsoft.com_ | _Talentsoft2026_ |
| Jefe | _jefe@talentsoft.com_ | _Talentsoft2026_ |
| Supervisor | _supervisor@talentsoft.com_ | _Talentsoft2026_ |
| Operario | _empleado@talentsoft.com_ | _Talentsoft2026_ |

<!-- Usa solo cuentas de demostración, nunca datos reales -->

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
