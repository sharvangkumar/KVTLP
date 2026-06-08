# KVTLP — Learning Management Platform

## Project Overview

A full-stack online education management system (LMS) supporting three roles: **Student**, **Teacher**, and **Admin**. The backend is a Spring Boot monolith that also serves the React SPA as static assets from a single executable JAR.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, Material UI, React Router, Axios, React Query |
| Backend | Java 21, Spring Boot 3.2, Spring Security, JWT, Spring Data JPA, H2 |
| Build | Maven (backend), npm/Vite (frontend) |
| API Docs | Springdoc OpenAPI (Swagger) |
| Testing | JUnit 5, Mockito (backend); React Testing Library (frontend) |

---

## Repository Structure

```
KVTLP/
├── frontend/          # React + TypeScript SPA (Vite)
├── backend/           # Spring Boot 3 application
├── docs/              # Architecture, API contracts, DB design, context
└── .github/           # Copilot instructions, role-specific skill files
```

### Frontend layout (`frontend/src/`)
```
components/layout/   # DashboardLayout (app bar + sidebar)
context/             # React context providers
hooks/               # Custom React Query hooks (e.g. usePrograms.ts)
pages/               # Page components (LoginPage, RegisterPage, ProgramListPage…)
routes/              # Route definitions (index.tsx)
services/            # Axios API services (authService, programService…)
theme/               # MUI theme config
types/               # TypeScript types
config/              # queryClient and other config
```

### Backend layout (`backend/src/main/java/com/kvtlp/backend/`)
```
user/          enrollment/    session/
program/       attendance/    quiz/
notification/  common/
```
Each module follows the same vertical slice:
`entity → repository → dto → service(interface + impl) → controller`

Common layer:
- `BaseEntity`, `Role` enum
- `exception/` — `ResourceNotFoundException`, `BadRequestException`, `GlobalExceptionHandler`
- `security/` — `SecurityConfig`, `PasswordEncoderConfig`
- `util/` — `JwtTokenProvider`, `OpenApiConfig`

---

## Architecture

### Backend — Layered (microservice-ready)
1. **Controller** — REST endpoints, request/response mapping
2. **Service** — Business logic, `@Transactional`
3. **Repository** — Spring Data JPA
4. **Entity** — JPA-mapped DB entities
5. **DTO** — API contracts (Java Records where appropriate)

Design principles: SOLID, constructor injection (`@RequiredArgsConstructor`), DTO-based APIs, global exception handling, Swagger annotations.

### Frontend — React SPA
- **State**: React Query (server state) + React Context (auth)
- **Routing**: React Router with protected routes and role guards
- **Auth**: JWT stored and injected via Axios interceptors
- **HTTP**: Axios `apiClient` with auto-token injection and 401 redirect

### Deployment
React build artifacts are copied to `backend/src/main/resources/static`. Spring Boot serves both the API and the React app from a single JAR:
```
java -jar learning-platform-backend-1.0.0.jar
```

---

## Authentication & Authorization

- **Mechanism**: JWT Bearer tokens
- **Roles**: `ROLE_ADMIN`, `ROLE_TEACHER`, `ROLE_STUDENT`
- All protected endpoints require a valid JWT
- Frontend stores token in localStorage; Axios interceptor attaches it

---

## Core Modules & API Endpoints

| Module | Key Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login` |
| Users | `GET/PUT/DELETE /api/users/{id}` |
| Programs | `GET/POST /api/programs`, `PUT/DELETE /api/programs/{id}` |
| Enrollments | `POST /api/enrollments`, `GET /api/enrollments/student/{id}` |
| Sessions | `GET/POST /api/sessions`, `PUT/DELETE /api/sessions/{id}` |
| Attendance | `POST /api/attendance`, `GET /api/attendance/student/{id}` |
| Quizzes | `GET/POST /api/quizzes`, `GET/POST /api/questions`, `POST /api/submissions` |
| Notifications | `GET /api/notifications`, `POST /api/notifications` |

Full Swagger UI: `http://localhost:8080/api/swagger-ui.html`

---

## Database Schema (H2 — dev)

| Table | Key Columns |
|---|---|
| USERS | id, username, email, password, role, active, created_at |
| PROGRAMS | id, title, description, teacher_id, start_date, end_date |
| ENROLLMENTS | id, student_id, program_id, enrollment_date |
| SESSIONS | id, program_id, title, meeting_link, recording_link, start_time, end_time |
| ATTENDANCE | id, student_id, session_id, status |
| QUIZZES | id, program_id, title, total_marks |
| QUESTIONS | id, quiz_id, question_text, options (a–d), correct_answer |
| SUBMISSIONS | id, quiz_id, student_id, score |
| NOTIFICATIONS | id, user_id, message, status, created_at |

---

## Running Locally

### Backend
```bash
cd backend
mvn clean install
mvn spring-boot:run
# API available at http://localhost:8080/api
# H2 console at http://localhost:8080/api/h2-console
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env   # set VITE_API_BASE_URL=http://localhost:8080/api
npm run dev
# App available at http://localhost:3000
```

---

## Coding Standards

- **SOLID principles** throughout
- **Constructor injection** — never field injection
- **DTO-based APIs** — entities never leave the service layer
- **Global exception handling** — `GlobalExceptionHandler` maps exceptions to HTTP responses
- **OpenAPI/Swagger** annotations on all controllers
- **Unit tests** — JUnit 5 + Mockito for backend services; React Testing Library for frontend
- **Java Records** preferred for immutable DTOs
- **No comments** unless the WHY is non-obvious

---

## Enabled Plugins (`.claude/settings.json`)

| Plugin | Purpose |
|---|---|
| `andrej-karpathy-skills@karpathy-skills` | Behavioral guidelines to avoid LLM coding mistakes |
| `superpowers@claude-plugins-official` | Workflow skills (TDD, debugging, brainstorming, git worktrees…) |
| `frontend-design@claude-plugins-official` | Frontend UI/UX design guidance for React + MUI work |

---

## Key Docs

| File | Contents |
|---|---|
| `docs/context.md` | Full requirements and non-functional requirements |
| `docs/architecture.md` | Layer breakdown and deployment model |
| `docs/api-contracts.md` | Concise API contract reference |
| `docs/database-design.md` | Full table/column definitions |
| `backend/README.md` | Backend setup, all API endpoints, code standards |
| `frontend/README.md` | Frontend setup, component guide, environment vars |
| `frontend/PROGRAM_LIST_IMPLEMENTATION.md` | Detailed design for the Program List page |
| `.github/copilot-instructions.md` | AI coding instructions for this repo |
