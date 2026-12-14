# Arqon

### AI Software Architect

**From idea to software.**

Arqon is an AI-powered software engineering platform designed to transform a software idea into a structured, development-ready project.

Instead of simply generating code from a prompt, Arqon aims to understand the project requirements, design its architecture, plan the implementation, generate code, test the result, identify errors, and continuously improve the project.

> **Arqon is not just an AI code generator. It is an AI software-engineering system.**

---

## 🚀 What Arqon does

Arqon turns a natural-language software idea into a saved, reviewable engineering plan:
- Extracts goals, user roles, features, functional and non-functional requirements, constraints, assumptions, and risks.
- Recommends a project-specific technology stack and describes the system architecture.
- Outlines data entities and fields, API endpoints, implementation tasks, dependencies, estimates, and milestones.
- Saves blueprints to SQLite or PostgreSQL and provides a responsive dashboard with Markdown export and copy actions.
- Supports Gemini and OpenAI providers, with a useful local mock provider when no key is configured.

---

## 🛠️ Technology Stack

### Frontend
- **Framework:** React 19 (Vite)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4 (native CSS configuration)
- **Icons:** Lucide React
- **HTTP Client:** Axios

### Backend
- **Framework:** FastAPI
- **Validation:** Pydantic v2
- **ORM:** SQLAlchemy (Async)
- **Database Drivers:** `aiosqlite` (SQLite), `asyncpg` (PostgreSQL)

### AI
- Service abstraction layer supporting **Gemini API** and **OpenAI API** with structured output mapping.
- Built-in **MockProvider** fallback if no API keys are configured.

---

## 📁 Project Structure

```text
arqon/
├── .env                  # Configuration secrets
├── .env.example          # Environment template
├── .gitignore            # Git ignored folders
├── docker-compose.yml    # PostgreSQL Docker container configuration
├── README.md             # This documentation
│
├── backend/
│   ├── app/
│   │   ├── api/          # /health and /projects controllers
│   │   ├── agents/       # ProjectAnalyzer AI prompt instructions
│   │   ├── core/         # config.py, database.py, logging.py
│   │   ├── models/       # SQLAlchemy models (Project, ProjectBlueprint)
│   │   ├── schemas/      # Pydantic schemas (ProjectBlueprint, UserRole, Feature, etc.)
│   │   ├── services/     # ai_service (LLM abstraction), project_service (DB flows)
│   │   └── main.py       # FastAPI application bootstrap
│   ├── tests/            # pytest suite (health, inputs, validation, mocks)
│   └── requirements.txt  # Python requirements list
│
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/        # Dashboard.tsx, ProjectPage.tsx
    │   ├── services/     # api.ts (Axios calls)
    │   ├── types/        # blueprint.ts (TypeScript schemas)
    │   ├── App.tsx       # Core orchestrator and shell
    │   └── index.css     # CSS rules with custom scrollbars and Tailwind theme
    ├── index.html        # HTML layout with SEO configurations
    ├── package.json      # Node configuration
    └── vite.config.ts    # Vite compiler settings
```

---

## 🔧 Environment Variables

Create a `.env` file in the root of the workspace. Refer to `.env.example`:

```env
# Database configuration
# Leave blank to automatically use SQLite (sqlite+aiosqlite:///./arqon.db)
DATABASE_URL=

# LLM provider configuration: "gemini" or "openai"
LLM_PROVIDER=gemini

# Model name:
# For Gemini: e.g., gemini-1.5-flash or gemini-2.0-flash
# For OpenAI: e.g., gpt-4o or gpt-4o-mini
LLM_MODEL=gemini-1.5-flash

# API Keys
# Leave blank to automatically run using the MockProvider
LLM_API_KEY=
```

---

## ⚡ Local Development Setup

### Prerequisite
Ensure you have **Python 3.12+** and **Node.js 18+** installed.

---

### Step 1: Run the Backend

1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI server:
   ```bash
   uvicorn app.main:app --port 8000
   ```
The backend server will run on `http://localhost:8000`. The DB tables will be created automatically.

---

### Step 2: Run the Frontend

1. Open a new terminal and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev -- --port 5173
   ```
The frontend server will run on `http://localhost:5173`.

---

### Step 3: Run PostgreSQL (Optional)
If you want to use PostgreSQL instead of SQLite, start the database container:
```bash
docker-compose up -d
```
Then update your `.env` file:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/arqon
```

---

## 🧪 Testing the Application

To run the backend test suite:
1. Navigate to the `backend` directory.
2. Run `pytest`:
   ```bash
   # On Windows:
   .\venv\Scripts\pytest
   # On macOS/Linux:
   pytest
   ```

---

## 🌐 API Endpoints

- **GET `/api/health`:** Checks backend health status.
- **POST `/api/projects/analyze`:** Accepts `{"idea": "description text"}` and outputs the structured blueprint.
- **GET `/api/projects`:** Retrieves a list of previously generated project summaries.
- **GET `/api/projects/{project_id}`:** Fetches the full blueprint details for a project.

---

## 🗺️ Roadmap & Phase Completion Status

### Phase 1 — Project Foundation
* [x] Repository setup
* [x] Backend setup
* [x] Frontend setup
* [x] Database setup
* [x] Basic project model
* [x] Environment configuration

### Phase 2 — AI Project Analyzer
* [x] Natural-language project input
* [x] Requirement extraction
* [x] User story generation
* [x] Constraint detection
* [x] Requirement validation

### Phase 3 — Architecture Engine
* [x] Technology stack recommendation
* [x] Architecture generation and component identification
* [x] Logical data model and API specification

### Phase 4 — Development Planner
* [x] Implementation task generation
* [x] Task dependencies, estimates, and priority
* [x] Milestone grouping
* [x] Blueprint copy and Markdown export

---

## Known limitations
- Without `LLM_API_KEY`, Arqon uses a deterministic example blueprint so the product can be explored locally. Configure a provider key for idea-specific analysis.
- Generated schemas are planning artifacts. Review architecture, security, estimates, and API contracts with the team before implementation.
- Authentication, collaborative editing, task status updates, and source-code generation are outside the current release scope.

## Deployment configuration

The frontend calls `/api` by default. Vite proxies this path to `http://localhost:8000` during development. Set `VITE_API_BASE_URL` to the deployed API base URL when building for production. Set `CORS_ORIGINS` in the backend environment to a comma-separated list of trusted frontend origins.

---

## 👨‍💻 Author

**Abdul Ahad Saiyed**  
BE Computer Engineering Student  
LJ University  

---

## 📄 License

This project is currently under development. License information will be added as the project matures.
