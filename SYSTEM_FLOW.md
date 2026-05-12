# CTech SMRS — System Flow

**CTech SMRS** (Student Monitoring & Recording System) is a full-stack web application for managing student records, grades, and deficiencies.

---

## Architecture Overview

```
┌─────────────────┐         ┌─────────────────────────────┐
│   Frontend      │◄───────►│   Backend (FastAPI)         │
│   (HTML/JS/CSS) │  REST   │   Port: 8000                 │
│   Port: 5500    │   API   │                             │
└─────────────────┘         └─────────────────────────────┘
                                   │
                                   ▼
                          ┌─────────────────────┐
                          │   SQLite Database   │
                          │   (student.db)      │
                          └─────────────────────┘
```

---

## 1. Application Startup

- **Backend** (`main.py`): Initializes FastAPI app with CORS middleware and lifespan handler
- On startup, `init_db()` creates all database tables automatically
- **Frontend** (`index.html`): Loads and calls `DOMContentLoaded` init
- Frontend fetches all data in parallel: students, subjects, grades, deficiencies, dashboard stats

---

## 2. Data Flow — CRUD Operations

| Feature | Frontend | Backend Routes | Repository | Model |
|---------|----------|----------------|------------|-------|
| Students | `app.js` → `saveStudent()` | `student_routes.py` | `student_repo.py` | `students_model.py` |
| Grades | `saveGrade()` | `grade_routes.py` | `grade_repo.py` | `grade_model.py` |
| Deficiencies | `saveDeficiency()` | `deficiency_routes.py` | `deficiency_repo.py` | `deficiencies_model.py` |
| Curriculum | `switchCurrTab()` | `curriculum_routes.py` | `curriculum_repo.py` | `curriculum_model.py` |
| Dashboard | `loadDashboardStats()` | `dashboard_routes.py` | — | — |

---

## 3. Key Modules

| Layer | Purpose |
|-------|---------|
| **Routes** | Define API endpoints (GET/POST/PUT/DELETE) |
| **Repository** | Database queries (CRUD operations) |
| **Schemas** | Pydantic validation models |
| **Models** | SQLAlchemy ORM models |
| **Services** | Business logic (email validation) |
| **Database** | SQLite connection + table initialization |

---

## 4. User Interaction Flow

1. User opens `index.html` → Dashboard loads by default
2. **Sidebar Navigation** → Switch pages via `showPage()`
3. **Modal Forms** → Add/Edit records → `apiFetch()` calls backend
4. **Tables** → Rendered dynamically from `db` cache
5. **Dashboard Stats** → Real-time counts from `/dashboard/stats`

---

## 5. API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/students/` | GET, POST | List/Create students |
| `/students/{id}` | GET, PUT, DELETE | Single student operations |
| `/grades/` | GET, POST | List/Create grades |
| `/deficiencies/` | GET, POST | List/Create deficiencies |
| `/curriculum/` | GET | Fetch curriculum by course |
| `/dashboard/stats` | GET | Aggregate statistics |

---

## 6. Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | Vanilla HTML, CSS, JavaScript |
| Backend | FastAPI (Python) |
| Database | SQLite |
| ORM | SQLAlchemy |
| Validation | Pydantic |

---

## 7. Project Structure

```
CTech SMRS/
├── frontend/
│   ├── index.html      # Main HTML page
│   ├── app.js          # Frontend JavaScript logic
│   └── style.css       # Stylesheet
├── backend/
│   ├── app/
│   │   ├── main.py     # FastAPI application entry point
│   │   ├── routes/     # API route handlers
│   │   ├── repository/ # Database operations
│   │   ├── schemas/    # Pydantic models
│   │   ├── models/     # SQLAlchemy ORM models
│   │   ├── services/  # Business logic
│   │   └── database/   # DB connection & initialization
│   └── .venv/          # Python virtual environment
├── database_schema.md  # Database schema documentation
└── SYSTEM_FLOW.md      # This file
```

---

The system follows a **RESTful API pattern** with a clean separation between the frontend UI and backend services.
