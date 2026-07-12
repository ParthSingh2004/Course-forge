# CourseForge — Project Folder Structure

This document outlines the organization of files and directories in the CourseForge workspace, explaining the purpose of each component.

---

## 1. Project Directory Tree

```
CourseForge/
├── .agents/                 # Workspace-scoped agent customization rules
├── alembic/                 # Alembic database migrations history and config
│   ├── versions/            # Database migration scripts
│   ├── env.py               # Migrations runner environment setup
│   └── script.py.mako       # Migration template script
├── app/                     # Python Backend Application Code
│   ├── api/                 # FastAPI REST Endpoints & Routers
│   │   ├── admin_routes.py  # User & Company administration
│   │   ├── course_routes.py # Course CRUD operations
│   │   └── routes.py        # Core API, imports/exports, and AI generation
│   ├── auth/                # Security, Password Hashing, & JWT Token management
│   │   ├── auth.py          # Hashing logic and JWT validation helper functions
│   │   └── auth_routes.py   # Auth routes (registration, login, verification)
│   ├── db/                  # SQLAlchemy ORM, Models, Database Engine & Seeder
│   │   ├── database.py      # SQLAlchemy connection URL parser and sessions
│   │   ├── models.py        # Database schema definitions (Companies, Users, Courses)
│   │   └── seed.py          # Seeder logic to insert default tenants
│   ├── media/               # Media Storage Abstraction
│   │   └── storage.py       # Unified storage engine (Local disk vs AWS S3/MinIO)
│   └── processors/          # Importers, Exporters, and Content Converters
│       ├── scorm12_schemas/ # Schema validation templates for SCORM 1.2
│       ├── pdf_parser.py    # PyMuPDF-based text and image parser
│       ├── pptx_parser.py   # python-pptx presentation layout extractor
│       ├── scorm_builder.py # Converts course JSON into standalone SCORM zip
│       ├── scorm_parser.py  # Unzips and imports third-party SCORM courses
│       └── scorm_shim.py    # Generates client-side SCORM communications shim
├── courseforge-frontend/     # React Course Builder Frontend App
│   ├── public/              # Static public assets (icons, images)
│   ├── scorm-runtime/       # Standalone Course Player Package
│   │   ├── dist/            # Compiled static JS/CSS players
│   │   ├── src/             # SCORM Player Source Code
│   │   │   ├── game-runtime.ts      # 2D Platformer Quiz using Kaboom.js
│   │   │   ├── runtime.ts           # Core Player, Navigation, Renderings
│   │   │   ├── schemas.ts           # TS interfaces for Course schemas
│   │   │   ├── scorm-api.ts         # SCORM 1.2/2004 API connector
│   │   │   ├── state-compressor.ts  # LZ-string compression utilities
│   │   │   └── trigger-worker.ts    # Web Worker trigger script dispatcher
│   │   ├── tsconfig.json    # TypeScript configurations
│   │   └── vite.config.ts   # Vite configuration for building runtime
│   ├── src/                 # Course Builder Source Code
│   │   ├── assets/          # CSS sheets, images, and static graphics
│   │   ├── components/      # UI components
│   │   │   ├── admin/       # Admin console views for companies/users
│   │   │   ├── auth/        # Login page and ProtectedRoute components
│   │   │   ├── blocks/      # WYSIWYG editor blocks (accordion, canvas, hotspot, video, audio, etc.)
│   │   │   └── ui/          # Modals, custom rich-text editors, inputs
│   │   ├── contexts/        # React Contexts (auth, theme)
│   │   ├── utils/           # Server API client helpers and storage
│   │   ├── App.jsx          # Main Course Editor component
│   │   ├── Dashboard.jsx    # User Course Dashboard view
│   │   └── main.jsx         # React application entrypoint
│   ├── package.json         # Builder NPM dependencies
│   └── vite.config.js       # Vite configuration for Builder
├── k8s/                     # Kubernetes Deployment Manifests
│   ├── api-deployment.yaml # Backend API pods and horizontal autoscale
│   ├── db-deployment.yaml  # Persistent volume claims and database service
│   └── frontend-deployment.yaml # Web server configurations
├── media/                   # Local file storage target for uploaded course media
├── scripts/                 # Administration and development maintenance scripts
├── Dockerfile               # Backend containerization file
├── docker-compose.yml       # Local multi-service orchestration file
├── main.py                  # Entry point for FastAPI application
└── requirements.txt         # Python dependencies mapping
```

---

## 2. Core Directory Breakdown

### A. Backend Engine (`app/`)
* **`api/`**: Serves as the traffic controller. `routes.py` is the largest file, coordinating course exports, imports, PPTX/PDF parsing, and communication with the Gemini AI service.
* **`db/`**: Defines the data models. The relational database maps companies (tenants), users (authors), and courses (JSON states).
* **`processors/`**: Houses layout parsers and packaging pipelines. `scorm_builder.py` is the primary code compiler that formats dynamic structures into SCORM-compatible static packages.

### B. Frontend Builder (`courseforge-frontend/`)
* **`src/components/blocks/`**: Each of the 26 interactive blocks is defined as a self-contained component. They manage their own inline form fields for slide design and synchronize changes back to the main `App.jsx` workspace state.
* **`scorm-runtime/`**: An independent workspace compiled into a single production script. It is embedded into every exported SCORM zip package, serving as the learner's player interface.

### C. Migration & Deployments
* **`alembic/`**: Stores database migrations, ensuring schemas stay synchronized between local development and multi-pod Kubernetes clusters.
* **`k8s/`**: Kubernetes manifests for production deployment, defining API pods, services, ingress nodes, database connections, and volume mappings.
