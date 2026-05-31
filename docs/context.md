# Learning Platform Context

## Overview

The Learning Platform is an online education management system supporting three roles:

1. Student
2. Teacher
3. Admin

The application consists of:

- React Frontend
- Spring Boot Backend
- H2 Database (initial phase)
- JWT Authentication
- REST APIs

---

# User Roles

## Student

Students can:

- Register
- Login
- View available programs
- Enroll in programs
- Access session calendar
- Join live sessions
- View recordings
- Attend quizzes
- Attend exams
- View scores
- Track attendance
- Receive notifications

---

## Teacher

Teachers can:

- Login
- View assigned programs
- Create sessions
- Schedule sessions
- Update sessions
- Add meeting links
- Upload recordings
- Create quizzes
- Create exams
- Evaluate submissions
- View students
- Track attendance
- Publish learning materials

---

## Admin

Admins can:

- Create programs
- Update programs
- Delete programs
- Assign teachers
- Publish calendars
- Manage users
- Manage roles
- Generate reports
- Configure system settings

---

# Technical Requirements

Frontend:

- React
- TypeScript
- Material UI
- React Router
- Axios
- React Query

Backend:

- Java 21
- Spring Boot 3.x
- Spring Security
- JWT Authentication
- Spring Data JPA
- H2 Database

Testing:

- JUnit 5
- Mockito
- React Testing Library

---

# Authentication

Authentication mechanism:

JWT Bearer Token

Roles:

ROLE_ADMIN
ROLE_TEACHER
ROLE_STUDENT

Protected endpoints require JWT.

---

# Core Modules

1. User Management
2. Program Management
3. Enrollment Management
4. Session Management
5. Attendance Management
6. Assessment Management
7. Notification Management
8. Reporting

---

# Non Functional Requirements

- Responsive UI
- RESTful APIs
- Layered Architecture
- SOLID Principles
- DTO pattern
- Global Exception Handling
- Audit Logging
- API Documentation using Swagger
