# CourseForge — Database Schema & Media Storage Architecture

This document provides a detailed breakdown of the database schema and media storage structure, explaining how various features read, write, and manage data.

---

## 1. Database Schema

CourseForge uses an asynchronous SQLAlchemy engine that supports both **SQLite** (for local development) and **MySQL** (for production environments). The database schema consists of three core tables: `companies`, `users`, and `courses`.

```mermaid
erDiagram
    COMPANIES ||--o{ USERS : has
    COMPANIES ||--o{ COURSES : owns
    USERS ||--o{ COURSES : creates
    
    COMPANIES {
        string id PK
        string name
        string slug "Unique index"
        string logo_url
        boolean is_active
        datetime created_at
    }
    
    USERS {
        string id PK
        string company_id FK
        string username "Unique index"
        string email "Unique index"
        string hashed_password
        string full_name
        string role "admin | author"
        boolean is_active
        datetime created_at
        datetime last_login
    }
    
    COURSES {
        string id PK
        string user_id FK
        string company_id FK
        string title
        json authoring_state "JSON course definition"
        boolean is_deleted "Soft delete flag"
        datetime created_at
        datetime updated_at
    }
```

### A. The `companies` Table
Serves as the organizational tenant mapping. Every user and course belongs to a specific company, supporting multi-tenant isolation.
* `id`: Primary key (UUID string, 36 chars).
* `slug`: Unique url-friendly identifier (e.g. `default` or `enterprise`).
* `is_active`: Boolean flag allowing admins to disable access for entire companies.

### B. The `users` Table
Stores authentication credentials and roles for administrators and authors.
* `id`: Primary key (UUID string, 36 chars).
* `company_id`: Foreign key referencing `companies.id` with `ondelete="CASCADE"`.
* `role`: Determines access level. `super_admin` or `admin` can access the tenant dashboard to manage users/companies; `author` can create and edit courses.
* Indexes: Composite index on `(company_id, role)` to speed up user listings.

### C. The `courses` Table
Stores metadata and the full serialized content of authored slide-based courses.
* `id`: Primary key (UUID string, 36 chars).
* `user_id`: Foreign key pointing to the user who authored the course.
* `company_id`: Foreign key identifying the tenant company.
* `is_deleted`: Boolean used for soft-deletion.
* `authoring_state`: A JSON database column containing the course structure:
  * **Slides**: Array of slides, each containing visual coordinates, background colors, and component lists.
  * **Triggers**: Graph of trigger events (e.g. `slideEnter`, `variableChanged`) mapping actions (e.g. `goToSlide`, `setVariable`).
  * **Variables**: Local variables (booleans, numbers, strings) used for tracking progress or gating navigation.
  * **Policy**: Rules like `passingScore` (percentage required to pass) and `navigationRestriction` (gated vs free navigation).
  * **Theme**: Configuration for fonts, colors, and layout styles.
* Indexes: Composite indexes on `(user_id, is_deleted)` and `(company_id, is_deleted)` for dashboard retrieval.

---

## 2. Media Storage Architecture

Media files (images, audio, video) are decoupled from the database and handled by a unified storage abstraction layer (`app/media/storage.py`).

### Storage Backends
1. **Local Backend (`MEDIA_BACKEND=local`)**:
   * File location: Saves binaries directly to `media/<media_id>.<extension>` (e.g. `media/a8b9...png`).
   * API routing: Client files are served by proxying requests through the FastAPI route `/api/media/{media_id}`.
2. **S3 Backend (`MEDIA_BACKEND=s3`)**:
   * File location: Uploads assets to an S3 bucket under the prefix `media/{media_id}.{ext}` using the asynchronous `aioboto3` library.
   * Access routes: Supports presigned direct URLs (fetching from S3 directly) or proxy streaming through `/api/media/{media_id}` to keep endpoints consistent.

---

## 3. How Features Utilize Storage

### A. Course Builder & Canvas Blocks
* **JSON State**: When saving, the frontend sends the serialized course JSON tree containing layout settings and coordinates. This is stored directly in `courses.authoring_state` in the SQL database.
* **Component References**: Any media placed on a slide (e.g. canvas images, background audio, video blocks) is stored as a reference URL pointing to `/api/media/{media_id}`.

### B. Image, Audio, & Video Uploads
* **Upload Flow**: Authors upload media files in the editor. This sends a multipart request to endpoints like `/api/upload_audio` or `/api/upload_scorm`.
* **Persistence**: The backend generates a unique `media_id` (UUID hex), saves the file via `put_media`, and writes it to S3 or local storage.
* **Reference**: The backend returns the URL `"/api/media/{media_id}"` to the frontend, which embeds it into the course state JSON.

### C. AI Image Generator & Unsplash Integrations
* **Imagen 4.0 API**: When generating images via prompt, the backend receives image bytes from the Google API, saves them via `put_media`, and writes them to the storage bucket.
* **Unsplash Downloader**: The `/api/unsplash-download` route fetches photo bytes from Unsplash, saves them to storage, and returns a local relative URL, resolving cross-origin (CORS) issues in the browser player.

### D. PPTX & PDF Slide Importers
* **Layout Decomposition**: The backend parses uploaded slides.
* **Asset Extraction**: Images embedded in slides are extracted, compressed using `Pillow`, and written to S3 or local storage via `put_media`.
* **Coordinates Mapping**: The extracted text structures and image resource links are returned to the editor as layout coordinate arrays.

### E. SCORM Runtime Player (cmi.suspend_data)
* **LMS Database Storage**: Unlike authoring, the learner's runtime progress (completed sections, variables, and scores) is stored inside the LMS database.
* **Data Limits**: SCORM 1.2 enforces a strict limit of 4,096 characters on the `cmi.suspend_data` field.
* **Compression Solution**: The player compiles learner state into a compact JSON, compresses it using LZ-string compression (`state-compressor.ts`), and writes the compressed Base64 string to `cmi.suspend_data`.
* **Bookmarking**: The current slide index is saved to `cmi.core.lesson_location` (or `cmi.location` in SCORM 2004) as a secondary bookmarking fallback.
