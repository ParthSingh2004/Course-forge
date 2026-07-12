# CourseForge — Tech Stack Documentation

This document details the technologies, libraries, APIs, and frameworks utilized to build CourseForge's backend api service, interactive React builder, and standalone SCORM player package.

---

## 1. Core Programming Languages
* **Backend**: **Python (3.10+)** — Chosen for its mature ecosystem in file processing (PowerPoints, PDFs), database ORMs, and AI client libraries.
* **Frontend**: **JavaScript (React / ES6)** — Used for building the main WYSIWYG course builder editor.
* **SCORM Player**: **TypeScript (TS)** — Used for the core player engine (`scorm-runtime`) to enforce strict type checking across complex SCORM data schemas and state definitions.

---

## 2. Backend Tech Stack

### A. Core Framework & Web Server
* **FastAPI (v0.136.0)**: A modern, high-performance web framework for building APIs with Python, based on standard Python type hints. Serves async routes, request validation via Pydantic, and automated OpenAPI documentation.
* **Uvicorn / Gunicorn**: ASGI web servers running the FastAPI event loop, handling concurrent requests, health checking, and containerized deployments.

### B. Database & Migrations
* **SQLAlchemy (v2.0+)**: Used as the Object-Relational Mapper (ORM) utilizing Python's `asyncio` loop for non-blocking database sessions (`async_sessionmaker`).
* **aiosqlite / aiomysql**: Asynchronous drivers used to connect to SQL engines. SQLite is used for local development (`courseforge.db`), and MySQL/MariaDB is supported for production environments.
* **Alembic (v1.13+)**: Database migration tool utilized to track schema upgrades (e.g. adding columns, indexing foreign keys) across revisions.

### C. File Parsers & Extractors
* **python-pptx (v1.0.2)**: Reads and parses Microsoft PowerPoint (`.pptx`) slide structures, extracting slide layouts, shapes, coordinates, vector groups, formatting, and fonts.
* **PyMuPDF / fitz (v1.27.2)**: Extracts structural text spans (differentiating titles, headers, and body paragraphs) and high-resolution images from PDF files.
* **Pillow (v12.2.0)**: PIL library used to compress, resize, and re-format extracted slides and uploaded graphics before saving them to storage.

---

## 3. Media & Storage Abstraction
* **aioboto3 (v12.0+)**: An asynchronous wrapper around `boto3` used to upload, list, presign, and delete assets on S3-compatible cloud storage buckets (AWS S3, MinIO, Google Cloud Storage HMAC).
* **Local Storage Backend**: Falls back to writing files to the local `media/` directory and caching them in memory for single-instance or local developer setups.

---

## 4. External Web APIs & AI Integrations
* **Google Generative AI (Gemini 3.5 Flash)**: Configured using `google-generativeai`. Powers the two-pass AI course generation system: generating course outlines from prompts, and expanding slide items into rich educational pages.
* **Google Imagen 4.0 (`imagen-4.0-fast-generate-001`)**: Used via a Google Cloud predict endpoint to generate custom graphic assets directly from slide prompts.
* **Unsplash API**: Serves high-quality background photos, enabling direct search and download from the course builder.

---

## 5. Frontend Tech Stack (Course Builder)
* **Vite**: Modern frontend build tool providing fast Hot Module Replacement (HMR) and optimized Rollup bundles.
* **React (v18)**: Single Page Application framework used to manage workspace layout states, undo/redo stacks, blocks list rendering, and configuration drawers.
* **TailwindCSS (v3)**: Utility-first CSS framework for interface layouts, grids, visual themes, and responsive views.
* **Lucide React**: Modern vector icon set.

---

## 6. SCORM Runtime Player Stack (Standalone Package)
* **HTML5 Audio/Video**: Core elements used to render standard audio and video components, complete with track timelines, playback controls, and completion checkpoints.
* **Three.js (WebGL)**: Renders 360-degree panorama virtual tour slides inside a WebGL canvas by projection-mapping flat images onto a 3D sphere.
* **Kaboom.js (v3000.1.17)**: High-performance 2D HTML5 canvas game engine used to build the platformer game quiz. It features collision physics, animations, and checkpoint states.
* **LZ-String Compression**: Compresses the JSON progress tree into a compact Base64 string, preventing the learner's state from overflowing the SCORM 1.2 `cmi.suspend_data` limit of 4,096 characters.
* **Web Workers**: Runs a background sandbox thread (`trigger-worker-script.ts`) to execute user-defined trigger logic, script evaluations, and variable constraints without blocking the browser's UI rendering process.
