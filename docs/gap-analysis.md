# KVTLP Learning Management Platform — Gap Analysis

**Date:** 2026-06-03
**Reviewed by:** Senior Functional Tester · Senior Architect · Senior Security Engineer (parallel static analysis)
**Codebase commit:** 310dc70 (initial commit)

---

## Executive Summary

The KVTLP platform has a well-structured architectural skeleton — every module has the correct Controller → Service → Repository → DTO layering, all dependencies are constructor-injected, and the frontend routing and auth context are properly wired. However the application is **not yet production-safe or functionally complete** in three critical areas:

1. **~25 service methods are stubs** — every create / update / delete operation across 6 of 7 backend modules silently does nothing or returns `null`, making the app effectively read-only at runtime.
2. **Zero role-based access control on backend endpoints** — any authenticated user (including students) can call admin or teacher endpoints directly via HTTP.
3. **Any visitor can self-register as `ROLE_ADMIN`** through the public registration UI, gaining full administrative access immediately.

The gaps below are numbered and colour-coded by severity for triage.

---

## Severity Key

| Level | Meaning |
|---|---|
| 🔴 CRITICAL | Data loss, full auth bypass, or immediate crash in production |
| 🟠 HIGH | Security vulnerability or broken core feature |
| 🟡 MEDIUM | Missing required feature or exploitable under specific conditions |
| 🔵 LOW | Code quality, maintainability, or minor UX issue |

---

## Part 1 — Security Gaps

### 🔴 SEC-01 — Hardcoded JWT Secret in Source Control

**Files:** `backend/src/main/resources/application.yml` line 27, `common/util/JwtTokenProvider.java` line 17

The JWT signing secret is committed as a plain-text literal in both the config file and as a `@Value` fallback default. Anyone with repository read access can forge any JWT token for any user or role, bypassing authentication entirely.

**Fix:** Remove from source. Inject via environment variable: `JWT_SECRET`. Delete the fallback default from the `@Value` annotation.

---

### 🔴 SEC-02 — Self-Registration to `ROLE_ADMIN` Is Unrestricted

**Files:** `RegisterPage.tsx` lines 158–168, `user/service/impl/AuthServiceImpl.java` line 61

`RegisterPage.tsx` renders `ROLE_ADMIN` as a selectable option in the public registration form. The backend `AuthServiceImpl.register()` assigns `registerRequest.getRole()` directly to the new user with no restriction. Any person can POST `{"role":"ROLE_ADMIN"}` to `/api/auth/register` and receive an admin JWT immediately.

**Fix (backend):** Whitelist only `ROLE_STUDENT` and `ROLE_TEACHER` on the public registration path. Admin creation should require an existing admin JWT.
**Fix (frontend):** Remove `ROLE_ADMIN` from the registration dropdown.

---

### 🔴 SEC-03 — H2 Console Exposed Globally with Empty Password

**File:** `backend/src/main/resources/application.yml` lines 5–14

H2 console is enabled with no profile guard, `username: sa`, and an empty password. There is no Spring Security rule blocking `/h2-console`. This allows arbitrary SQL execution against the in-memory database on any network-accessible server.

**Fix:** Wrap in `@Profile("dev")`. Add `requestMatchers("/h2-console/**").denyAll()` to `SecurityConfig`. Or disable entirely: `h2.console.enabled: false`.

---

### 🔴 SEC-04 — No Role-Based Access Control on Any Backend Endpoint

**File:** `common/security/SecurityConfig.java` lines 34–38

`SecurityConfig` enforces only `.anyRequest().authenticated()`. There are zero `@PreAuthorize`, `@Secured`, or `.hasRole()` rules on any of the 50+ endpoints across 9 controllers. Any authenticated student token can call `DELETE /api/users/{id}`, `POST /api/programs`, `POST /api/quizzes`, etc.

**Unguarded privileged endpoints include:**

| Endpoint | Should require |
|---|---|
| `DELETE /users/{id}`, `GET /users` | ADMIN |
| `POST /programs`, `PUT /programs/{id}`, `DELETE /programs/{id}` | ADMIN/TEACHER |
| `POST /sessions`, `DELETE /sessions/{id}` | ADMIN/TEACHER |
| `POST /questions`, `DELETE /questions/{id}` | ADMIN/TEACHER |
| `PUT /submissions/{id}`, `DELETE /submissions/{id}` | ADMIN/TEACHER |
| `POST /notifications` | ADMIN/system |

**Fix:** Enable `@EnableMethodSecurity` in `SecurityConfig`. Apply `@PreAuthorize("hasRole('ADMIN')")` / `hasAnyRole(...)` to every controller method. This is the highest-priority fix after SEC-01 and SEC-02.

---

### 🟠 HIGH-SEC-01 — JWT Stored in `localStorage` (XSS Risk)

**Files:** `frontend/src/services/authService.ts` lines 8–9, `services/api.ts` line 15

Both the JWT token and the full `AuthResponse` object (id, username, email, role) are stored in `localStorage`. Any JavaScript running on the page — including an XSS payload or a compromised npm dependency — can steal the token and impersonate the user for up to 24 hours.

**Fix:** Store token in an `HttpOnly` cookie set by the server on login. Remove localStorage token storage.

---

### 🟠 HIGH-SEC-02 — No Server-Side Token Revocation / Logout

**Files:** `AuthController.java`, `AuthServiceImpl.java`

There is no `/api/auth/logout` endpoint. `authService.logout()` on the frontend only clears `localStorage`. A stolen or compromised token remains valid for the full 24-hour expiry window with no way to invalidate it.

**Fix:** Implement a token blacklist (Redis-backed set of revoked JTIs) checked in `JwtAuthenticationFilter`, or adopt short-lived access tokens (15 min) with a `/api/auth/refresh` endpoint.

---

### 🟠 HIGH-SEC-03 — IDOR on All Resource-by-Owner-ID Endpoints

**Files:** `EnrollmentController`, `SubmissionController`, `NotificationController`, `AttendanceController`

Endpoints like `GET /enrollments/student/{studentId}`, `GET /submissions/student/{studentId}`, and `GET /notifications/user/{userId}` accept a path variable ID without verifying that the authenticated principal owns that resource. Any authenticated user can read any other user's data by guessing an integer ID.

**Fix:** In each endpoint, extract the authenticated principal via `SecurityContextHolder` and verify `principal.getId() == pathVariableId` (or require ADMIN role to query other users).

---

### 🟠 HIGH-SEC-04 — Internal Exception Messages Returned to Clients

**File:** `common/exception/GlobalExceptionHandler.java` lines 95–107

The catch-all handler returns `ex.getMessage()` verbatim in the HTTP 500 response body, potentially exposing database connection strings, table names, class names, and constraint violation details.

**Fix:** Replace `ex.getMessage()` with a static `"An unexpected error occurred."` string. Log the full exception server-side only.

---

### 🟠 HIGH-SEC-05 — Swagger UI Permanently Open to Unauthenticated Users

**Files:** `SecurityConfig.java` line 36, `application.yml` lines 40–46

`/api/swagger-ui/**` and `/api/v3/api-docs/**` are `permitAll()` with no profile guard, exposing the full API surface — all endpoint paths, parameters, DTOs, and auth schemas — publicly.

**Fix:** Restrict Swagger to a dev profile only or require `ROLE_ADMIN`. Add `@Profile("dev")` to `OpenApiConfig`.

---

### 🟡 MED-SEC-01 — Username Enumeration via Login Error Codes

**File:** `AuthServiceImpl.java` lines 32–41

"User not found" returns HTTP 404 (`ResourceNotFoundException`). "Wrong password" returns HTTP 401 (`IllegalArgumentException`). The different status codes allow an attacker to enumerate valid usernames.

**Fix:** Return HTTP 401 with the same message (`"Invalid username or password"`) for both cases.

---

### 🟡 MED-SEC-02 — Password Minimum Length is 6 Characters

**File:** `user/dto/RegisterRequest.java` line 20

`@Size(min = 6)` — below OWASP minimum of 8. No complexity requirements.

**Fix:** Raise to `@Size(min = 8)`. Add a complexity pattern annotation or service-layer validation.

---

### 🟡 MED-SEC-03 — Password Confirmation is Frontend-Only

**File:** `RegisterPage.tsx` lines 78–80, `RegisterRequest.java`

Password confirmation exists only in the React form. A direct API call bypasses it entirely.

**Fix:** Add `confirmPassword` to `RegisterRequest` DTO and validate `password.equals(confirmPassword)` in `AuthServiceImpl`.

---

### 🟡 MED-SEC-04 — `IllegalArgumentException` Globally Mapped to HTTP 401

**File:** `GlobalExceptionHandler.java` line 61

`IllegalArgumentException` is a JDK base class thrown by many framework operations (bad enum conversions, invalid arguments). Mapping it globally to HTTP 401 will emit misleading "Unauthorized" responses for unrelated runtime errors.

**Fix:** Introduce a domain-specific `InvalidCredentialsException`. Map only that to 401. Remove the `IllegalArgumentException` mapping or remap it to 400.

---

### 🟡 MED-SEC-05 — No Rate Limiting on Login Endpoint

There is no brute-force protection on `POST /api/auth/login` — unlimited password attempts, no account lockout, no CAPTCHA.

**Fix:** Add Spring Security's `AccountStatusUserDetailsChecker` with lockout, or a Bucket4j/Redis rate limiter on the login endpoint.

---

### 🔵 LOW-SEC-01 — CORS Hardcoded to Localhost, No Production Config

**File:** `SecurityConfig.java` lines 52–60

CORS is locked to `localhost:3000` and `localhost:8080` only. Deploying to any other domain will CORS-block all legitimate users. No `@Profile`-conditional CORS bean exists.

**Fix:** Externalise allowed origins to an environment variable (`CORS_ALLOWED_ORIGINS`). Provide separate dev and production configurations.

---

### 🔵 LOW-SEC-02 — JWT Validation Silently Swallows All Exceptions

**File:** `JwtTokenProvider.java` line 60

`validateToken()` catches bare `Exception` and returns `false` without logging. Expired tokens, tampered tokens, and malformed tokens are indistinguishable in monitoring.

**Fix:** Log each exception type with an appropriate level (`WARN` for expired, `ERROR` for tampered).

---

### 🔵 LOW-SEC-03 — No Security Event Audit Logging

No login success/failure, privilege escalation, user deletion, or admin action is written to an audit log anywhere. `context.md` requires "Audit Logging".

**Fix:** Add an `AuditLogService` that writes structured log entries for all authentication events and sensitive data mutations.

---

## Part 2 — Functional / Implementation Gaps

### 🔴 FUNC-01 — All Create Operations Return `null` → NPE at Runtime

**Files:** `ProgramServiceImpl`, `EnrollmentServiceImpl`, `SessionServiceImpl`, `AttendanceServiceImpl`, `QuizServiceImpl`, `QuestionServiceImpl`, `SubmissionServiceImpl`, `NotificationServiceImpl` — all `create*` methods

Every create method returns `null`. The controller wraps this `null` in `ResponseEntity.body(null)`. The frontend receives a null body on every POST and crashes at the React Query layer with a TypeError.

**Affected UI flows:** Create program, enroll in program, create session, mark attendance, create quiz, submit quiz, create question, create notification.

**Fix:** Implement the actual business logic in each `create*` method: construct entity from DTO → save via repository → map saved entity to DTO → return DTO.

---

### 🔴 FUNC-02 — All Update and Delete Operations Are Silent No-Ops

**Files:** `UserServiceImpl`, `ProgramServiceImpl`, `EnrollmentServiceImpl`, `SessionServiceImpl`, `AttendanceServiceImpl`, `QuizServiceImpl`, `QuestionServiceImpl`, `SubmissionServiceImpl`, `NotificationServiceImpl` — all `update*` and `delete*` methods

Every update/delete method fetches the entity and then does nothing. The HTTP response is 200/204 but no change is persisted. From the UI: editing a user, deleting a program, unenrolling from a course, marking a quiz score — all silently fail.

**Fix:** For updates: map DTO fields to entity → save. For deletes: call `repository.delete(entity)`.

---

### 🔴 FUNC-03 — `UnauthorizedPage.tsx` Build Error — Invalid MUI Icon Import

**File:** `frontend/src/pages/UnauthorizedPage.tsx` line 4

`import { LockIcon } from '@mui/icons-material'` — `LockIcon` is not a valid named export from MUI icons (the correct name is `Lock`). This will cause a TypeScript compilation error and break the build.

**Fix:** Change to `import { Lock as LockIcon } from '@mui/icons-material'`.

---

### 🟠 HIGH-FUNC-01 — Settings Page is Unreachable (Missing Route)

**Files:** `DashboardLayout.tsx` line 189, `routes/index.tsx`

`DashboardLayout` navigates to `/dashboard/settings` from the user avatar menu, but no route or `SettingsPage.tsx` component exists. Clicking "Settings" silently redirects back to the dashboard root.

**Fix:** Create `SettingsPage.tsx` and add `<Route path="settings" element={<SettingsPage />} />` inside the dashboard route group.

---

### 🟠 HIGH-FUNC-02 — Frontend Route Guards Missing for Sessions, Quizzes, Attendance

**File:** `routes/index.tsx`

`/dashboard/programs`, `/dashboard/sessions`, `/dashboard/attendance`, `/dashboard/quizzes`, and `/dashboard/notifications` have no `RoleProtectedRoute` wrapper. Any authenticated user can navigate directly to these URLs and access teacher/admin-only create/delete UI by knowing the path.

**Fix:** Wrap with `RoleProtectedRoute` where appropriate, or move the action button role checks to route-level guards consistent with how `/dashboard/users` is protected.

---

### 🟡 MED-FUNC-01 — No Calendar View (Required by context.md)

`context.md` requires students to "Access session calendar" and admins to "Publish calendars". No calendar component or page exists anywhere in the project.

**Fix:** Implement a `CalendarPage.tsx` using a library like `react-big-calendar`. Link session schedule data from the sessions API.

---

### 🟡 MED-FUNC-02 — No Learning Materials Module (Required by context.md)

`context.md` requires teachers to "Publish learning materials". No materials upload/view endpoint exists on the backend, no materials page exists on the frontend, and no materials entity exists in the database schema.

**Fix:** Add a `Material` entity (linked to `Program`), backend CRUD endpoints, and a frontend materials page.

---

### 🟡 MED-FUNC-03 — No Quiz/Exam Distinction (Required by context.md)

`context.md` specifies both quizzes and exams as separate concepts. The `Quiz` entity has no type discriminator field. Both are stored identically, making "Create exams" and "Attend exams" functionally impossible to distinguish.

**Fix:** Add `quizType: QuizType` (enum: `QUIZ`, `EXAM`) to the `Quiz` entity and DTO. Filter by type in the frontend quizzes and exams pages.

---

### 🟡 MED-FUNC-04 — Submission Data Model Cannot Support Teacher Evaluation

**File:** `quiz/entity/Submission.java`

`Submission` stores only `score: Integer`. There is no per-answer data. Teachers cannot "Evaluate submissions" (required by `context.md`) because there is no record of what answers were submitted.

**Fix:** Add a `SubmissionAnswer` entity with fields `questionId`, `selectedOption`, and link it to `Submission`. Update the quiz-taking UI to record selected answers.

---

### 🟡 MED-FUNC-05 — Student Enrollment Flow Has No Seed Data

**File:** `application.yml` — `ddl-auto: create-drop`

The H2 in-memory database is wiped on every restart. The student enrollment test and UI require at least one program to exist. Without seed data or a data-initialiser, new testers cannot exercise the enroll flow immediately.

**Fix:** Create a `DataInitializer.java` (`CommandLineRunner`) that seeds one admin user, one teacher, one student, and one program on application startup in dev mode.

---

### 🟡 MED-FUNC-06 — `GET /api/notifications` Flat List Endpoint Missing

**File:** `api-contracts.md` vs. `NotificationController.java`

`api-contracts.md` specifies `GET /api/notifications`. The implementation only provides `GET /api/notifications/user/{userId}`. No flat notification list endpoint exists.

**Fix:** Add `GET /api/notifications` to `NotificationController` (admin-only) or update `api-contracts.md` to reflect the actual user-scoped design.

---

### 🟡 MED-FUNC-07 — API Contract Path Mismatch on Submissions

**Files:** `api-contracts.md` vs. `SubmissionController.java`

Contract specifies `GET /api/submissions/{studentId}`. Implementation uses `GET /api/submissions/student/{studentId}`. The frontend already calls the implementation path, but the contract document is stale.

**Fix:** Update `api-contracts.md` to reflect the actual path, or rename the endpoint to match the contract.

---

### 🟡 MED-FUNC-08 — No My Scores / Results Page for Students

`context.md` requires students to "View scores". The `Submission` data exists but there is no page in the frontend where a student can see their quiz/exam results and scores.

**Fix:** Create a `MyResultsPage.tsx` that fetches `GET /api/submissions/student/{studentId}` and displays a table of quizzes taken with scores.

---

### 🔵 LOW-FUNC-01 — `EnrollmentsPage.tsx` — Invalid MUI Prop

**File:** `frontend/src/pages/EnrollmentsPage.tsx` lines 38–41

`<TableCell fontWeight={700}>` is not a valid MUI `TableCell` prop. TypeScript will flag this.

**Fix:** Change to `<TableCell sx={{ fontWeight: 700 }}>`.

---

### 🔵 LOW-FUNC-02 — `StudentsPage.tsx` Filters Roles Client-Side

**File:** `frontend/src/pages/StudentsPage.tsx`

Fetches all users (`GET /api/users`) and filters for `ROLE_STUDENT` in the browser. At scale this transfers unnecessary data.

**Fix:** Add `GET /api/users?role=ROLE_STUDENT` query parameter support to `UserController`, or create a dedicated `GET /api/users/students` endpoint.

---

### 🔵 LOW-FUNC-03 — No `data-testid` Attributes on Form Elements

All MUI form inputs lack `data-testid` props. Playwright and RTL tests must fall back to text-content and `name` attribute selectors, which are brittle and break on wording changes.

**Fix:** Add `inputProps={{ 'data-testid': 'login-username-input' }}` (and similar) to all form fields used in tests.

---

## Part 3 — Architecture & Code Quality Gaps

### 🟠 HIGH-ARCH-01 — No `@Valid` on Any Non-Auth Controller Write Endpoint

**Affected:** `ProgramController`, `EnrollmentController`, `SessionController`, `AttendanceController`, `QuizController`, `QuestionController`, `SubmissionController`, `NotificationController`, `UserController`

All write endpoints in these controllers accept `@RequestBody DTO` without `@Valid`. Even if the DTO classes were to gain constraint annotations, they would never be evaluated. Any caller can post null fields, empty strings, or negative numbers.

**Fix:** Add `@Valid` before every `@RequestBody` parameter on all mutating endpoints. Add `@NotBlank`, `@NotNull`, `@Size`, `@Min` constraints to the corresponding DTO classes.

---

### 🟠 HIGH-ARCH-02 — `Attendance.status` and `Notification.status` Are Untyped Strings

**Files:** `Attendance.java`, `Notification.java`, `NotificationServiceImpl.java` line 43

Status values are stored as plain `String` with no enum backing. Invalid values (`""`, `"YOLO"`) can be written to the database once write logic is implemented.

**Fix:** Create `AttendanceStatus` enum (`PRESENT`, `ABSENT`, `LATE`) and `NotificationStatus` enum (`UNREAD`, `READ`). Replace `String status` fields with the enum type.

---

### 🟡 MED-ARCH-01 — Swagger UI Security Path Matcher Likely Broken

**File:** `SecurityConfig.java` line 36

The allow-list uses `/api/swagger-ui/**`. With `server.servlet.context-path: /api`, the container strips `/api` before Spring Security path matching. The effective path Spring Security evaluates is `/swagger-ui/**` — the current matcher adds an extra `/api` prefix and will not match. This means the Swagger UI may actually be blocked by `anyRequest().authenticated()` rather than the intended `permitAll()`.

**Fix:** Change to `.requestMatchers("/swagger-ui/**", "/v3/api-docs/**").permitAll()` (without the `/api` prefix).

---

### 🟡 MED-ARCH-02 — Zero Test Coverage for 6 of 7 Backend Modules

`context.md` requires "JUnit 5 + Mockito" testing. Only `UserServiceImplTest` and `LearningPlatformApplicationTests` (smoke test) exist. All program, enrollment, session, attendance, quiz, and notification service logic is untested.

**Fix:** Write `@ExtendWith(MockitoExtension.class)` service tests for each module, targeting the business logic paths (create, duplicate check, not-found scenarios).

---

### 🟡 MED-ARCH-03 — No Production `application.yml` Profile

The only configuration file is `application.yml` with H2 in-memory DB, `create-drop` DDL, and H2 console enabled. There is no `application-prod.yml`. Deploying without overriding this file runs the app with an ephemeral database that loses all data on restart.

**Fix:** Create `application-prod.yml` (or `application-prod.properties`) with a persistent datasource URL (PostgreSQL/MySQL), `ddl-auto: validate`, H2 console disabled, and Swagger disabled.

---

### 🔵 LOW-ARCH-01 — Deprecated `SignatureAlgorithm.HS512` Usage

**File:** `JwtTokenProvider.java` line 28

`SignatureAlgorithm.HS512` is deprecated in JJWT 0.12.x. Generates compiler warnings and may fail in future JJWT upgrades.

**Fix:** Migrate to the non-deprecated API: `Jwts.SIG.HS512`.

---

### 🔵 LOW-ARCH-02 — Redundant `@ComponentScan` in Main Class

**File:** `LearningPlatformApplication.java`

`@SpringBootApplication` already scans the annotated class's package and all sub-packages. The explicit `@ComponentScan(basePackages = "com.kvtlp.backend")` is redundant and misleading.

**Fix:** Remove the `@ComponentScan` annotation.

---

### 🔵 LOW-ARCH-03 — No Application-Level Logging in Services or Controllers

All `*ServiceImpl` and all controller classes contain zero logging statements. `context.md` requires "Audit Logging". Only `JwtAuthenticationFilter` logs (one line).

**Fix:** Add `@Slf4j` to all service implementations. Log entry/exit of key operations at `DEBUG`, and security-relevant events (login, role assignment, deletion) at `INFO`/`WARN`.

---

### 🔵 LOW-ARCH-04 — `AuthServiceImpl` Uses `IllegalArgumentException` as Credentials Signal

**File:** `AuthServiceImpl.java` line 41

Throwing `IllegalArgumentException` for invalid credentials re-uses a JDK base class that the `GlobalExceptionHandler` maps globally to HTTP 401 — affecting any other code that throws this exception.

**Fix:** Introduce `InvalidCredentialsException extends RuntimeException` and map only that to 401 in the handler. Map bare `IllegalArgumentException` to 400 instead.

---

### 🔵 LOW-ARCH-05 — `UserController` URL Prefix Inconsistency

**File:** `UserController.java` line 14

Mapped to `@RequestMapping("/users")` while all other controllers explicitly use their full path (e.g., `/api/auth`, `/api/programs`). The effective path is correct at runtime via the context-path, but the inconsistency makes intent ambiguous.

**Fix:** Change to `@RequestMapping("/users")` is fine — just add an inline comment noting that `/api` is the context-path prefix, or follow convention and let all controllers be relative.

---

## Consolidated Priority Fix List

### Sprint 1 — Blockers (must fix before any demo or deployment)

| # | ID | Fix |
|---|---|---|
| 1 | SEC-01 | Externalise JWT secret to environment variable |
| 2 | SEC-02 | Block self-registration as ROLE_ADMIN |
| 3 | SEC-04 | Add RBAC (`@PreAuthorize`) to all backend endpoints |
| 4 | FUNC-01 | Implement all create* service methods |
| 5 | FUNC-02 | Implement all update* and delete* service methods |
| 6 | FUNC-03 | Fix `UnauthorizedPage.tsx` LockIcon import (build broken) |

### Sprint 2 — High Priority (security and core UX)

| # | ID | Fix |
|---|---|---|
| 7 | SEC-03 | Guard H2 console behind dev profile + security rule |
| 8 | SEC-05 | Restrict Swagger to dev profile |
| 9 | HIGH-SEC-01 | Move JWT to HttpOnly cookie |
| 10 | HIGH-SEC-02 | Implement server-side logout + token revocation |
| 11 | HIGH-SEC-03 | Add principal ownership checks to ID-based queries (IDOR) |
| 12 | HIGH-SEC-04 | Sanitise exception messages in 500 responses |
| 13 | HIGH-FUNC-01 | Create Settings page + route |
| 14 | HIGH-ARCH-01 | Add `@Valid` + DTO constraints to all non-auth write endpoints |

### Sprint 3 — Feature Completeness (required by context.md)

| # | ID | Fix |
|---|---|---|
| 15 | MED-FUNC-01 | Calendar view page |
| 16 | MED-FUNC-02 | Learning materials module |
| 17 | MED-FUNC-03 | Quiz / Exam type distinction |
| 18 | MED-FUNC-04 | Per-answer submission data model + teacher evaluation UI |
| 19 | MED-FUNC-05 | Dev seed data initialiser |
| 20 | MED-FUNC-08 | My Scores / Results page for students |
| 21 | MED-SEC-01 | Normalise login error response (prevent username enumeration) |
| 22 | MED-ARCH-01 | Fix Swagger UI path matcher in SecurityConfig |
| 23 | MED-ARCH-02 | Write unit tests for 6 untested backend modules |
| 24 | MED-ARCH-03 | Create `application-prod.yml` with persistent datasource |

### Sprint 4 — Polish and Hardening

| # | ID | Fix |
|---|---|---|
| 25 | MED-SEC-02/03 | Raise password minimum length; add backend confirmation check |
| 26 | MED-SEC-04 | Replace `IllegalArgumentException` global 401 mapping |
| 27 | MED-SEC-05 | Add login rate limiting / brute-force protection |
| 28 | HIGH-ARCH-02 | Introduce `AttendanceStatus` and `NotificationStatus` enums |
| 29 | LOW-SEC-01 | Externalise CORS origins; add production profile |
| 30 | LOW-SEC-03 | Implement audit logging service |
| 31 | LOW-ARCH-01 | Migrate from deprecated `SignatureAlgorithm.HS512` |
| 32 | LOW-ARCH-03 | Add `@Slf4j` logging to all services |
| 33 | LOW-FUNC-01 | Fix `EnrollmentsPage` `fontWeight` prop |
| 34 | LOW-FUNC-02 | Server-side role filtering for students endpoint |

---

## Playwright Test Suite

A complete 25-test Playwright spec has been generated at:
```
frontend/e2e/functional-tests.spec.ts
frontend/playwright.config.ts
```

To execute (requires backend + frontend running):

```powershell
# Terminal 1 — Backend
cd C:\Personal\projects\KVTLP\backend
mvn spring-boot:run

# Terminal 2 — Frontend
cd C:\Personal\projects\KVTLP\frontend
npm run dev

# Terminal 3 — Tests
cd C:\Personal\projects\KVTLP\frontend
npm install --save-dev @playwright/test
npx playwright install chromium
npx playwright test e2e/functional-tests.spec.ts --reporter=list
```

Screenshots are saved to `frontend/e2e/screenshots/` (38 screenshots across all flows).

---

## Gap Count Summary

| Severity | Security | Functional | Architecture | Total |
|---|---|---|---|---|
| 🔴 Critical | 4 | 3 | 0 | **7** |
| 🟠 High | 5 | 2 | 1 | **8** |
| 🟡 Medium | 5 | 8 | 3 | **16** |
| 🔵 Low | 3 | 3 | 5 | **11** |
| **Total** | **17** | **16** | **9** | **42** |
