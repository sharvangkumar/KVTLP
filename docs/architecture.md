# Architecture

## Frontend

React SPA

Pages:

- Login
- Register
- Dashboard
- Programs
- Enrollment
- Sessions
- Attendance
- Assessments
- Reports
- Admin Management

State Management:

- React Query

Routing:

- React Router

Authentication:

- JWT stored in HttpOnly Cookie

---

## Backend

Microservice Ready Architecture

Layers:

Controller
Service
Repository
Entity
DTO
Mapper
Security

---

## Services

User Service

Responsibilities:

- Registration
- Login
- User CRUD

Program Service

Responsibilities:

- Program CRUD
- Teacher Assignment

Session Service

Responsibilities:

- Session Scheduling
- Meeting Links
- Recordings

Assessment Service

Responsibilities:

- Quiz Management
- Exam Management
- Grading

Attendance Service

Responsibilities:

- Attendance Tracking

Notification Service

Responsibilities:

- Reminders
- Alerts

---

## Deployment

React build artifacts copied into:

src/main/resources/static

Spring Boot serves React.

Single executable:

learning-platform.jar

Run:

java -jar learning-platform.jar
