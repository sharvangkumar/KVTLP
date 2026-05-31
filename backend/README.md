# Learning Platform Backend

## Overview

Spring Boot 3 backend for Learning Platform using Java 21, Spring Security, JWT, and H2 Database.

## Project Structure

```
backend/
├── src/
│   ├── main/
│   │   ├── java/com/kvtlp/backend/
│   │   │   ├── LearningPlatformApplication.java
│   │   │   ├── user/
│   │   │   │   ├── entity/User.java
│   │   │   │   ├── dto/UserDTO.java
│   │   │   │   ├── repository/UserRepository.java
│   │   │   │   ├── service/UserService.java
│   │   │   │   ├── service/impl/UserServiceImpl.java
│   │   │   │   └── controller/UserController.java
│   │   │   ├── program/
│   │   │   │   ├── entity/Program.java
│   │   │   │   ├── dto/ProgramDTO.java
│   │   │   │   ├── repository/ProgramRepository.java
│   │   │   │   ├── service/ProgramService.java
│   │   │   │   ├── service/impl/ProgramServiceImpl.java
│   │   │   │   └── controller/ProgramController.java
│   │   │   ├── enrollment/
│   │   │   │   ├── entity/Enrollment.java
│   │   │   │   ├── dto/EnrollmentDTO.java
│   │   │   │   ├── repository/EnrollmentRepository.java
│   │   │   │   ├── service/EnrollmentService.java
│   │   │   │   ├── service/impl/EnrollmentServiceImpl.java
│   │   │   │   └── controller/EnrollmentController.java
│   │   │   ├── session/
│   │   │   │   ├── entity/Session.java
│   │   │   │   ├── dto/SessionDTO.java
│   │   │   │   ├── repository/SessionRepository.java
│   │   │   │   ├── service/SessionService.java
│   │   │   │   ├── service/impl/SessionServiceImpl.java
│   │   │   │   └── controller/SessionController.java
│   │   │   ├── attendance/
│   │   │   │   ├── entity/Attendance.java
│   │   │   │   ├── dto/AttendanceDTO.java
│   │   │   │   ├── repository/AttendanceRepository.java
│   │   │   │   ├── service/AttendanceService.java
│   │   │   │   ├── service/impl/AttendanceServiceImpl.java
│   │   │   │   └── controller/AttendanceController.java
│   │   │   ├── quiz/
│   │   │   │   ├── entity/
│   │   │   │   │   ├── Quiz.java
│   │   │   │   │   ├── Question.java
│   │   │   │   │   └── Submission.java
│   │   │   │   ├── dto/
│   │   │   │   │   ├── QuizDTO.java
│   │   │   │   │   ├── QuestionDTO.java
│   │   │   │   │   └── SubmissionDTO.java
│   │   │   │   ├── repository/
│   │   │   │   │   ├── QuizRepository.java
│   │   │   │   │   ├── QuestionRepository.java
│   │   │   │   │   └── SubmissionRepository.java
│   │   │   │   ├── service/
│   │   │   │   │   ├── QuizService.java
│   │   │   │   │   ├── QuestionService.java
│   │   │   │   │   ├── SubmissionService.java
│   │   │   │   │   └── impl/
│   │   │   │   │       ├── QuizServiceImpl.java
│   │   │   │   │       ├── QuestionServiceImpl.java
│   │   │   │   │       └── SubmissionServiceImpl.java
│   │   │   │   └── controller/
│   │   │   │       ├── QuizController.java
│   │   │   │       ├── QuestionController.java
│   │   │   │       └── SubmissionController.java
│   │   │   ├── notification/
│   │   │   │   ├── entity/Notification.java
│   │   │   │   ├── dto/NotificationDTO.java
│   │   │   │   ├── repository/NotificationRepository.java
│   │   │   │   ├── service/NotificationService.java
│   │   │   │   ├── service/impl/NotificationServiceImpl.java
│   │   │   │   └── controller/NotificationController.java
│   │   │   └── common/
│   │   │       ├── BaseEntity.java
│   │   │       ├── Role.java
│   │   │       ├── exception/
│   │   │       │   ├── ResourceNotFoundException.java
│   │   │       │   ├── BadRequestException.java
│   │   │       │   ├── ErrorResponse.java
│   │   │       │   └── GlobalExceptionHandler.java
│   │   │       ├── security/
│   │   │       │   ├── PasswordEncoderConfig.java
│   │   │       │   └── SecurityConfig.java
│   │   │       └── util/
│   │   │           ├── JwtTokenProvider.java
│   │   │           └── OpenApiConfig.java
│   │   └── resources/
│   │       └── application.yml
│   └── test/
│       └── java/com/kvtlp/backend/
│           ├── LearningPlatformApplicationTests.java
│           └── user/service/impl/UserServiceImplTest.java
├── pom.xml
└── README.md
```

## Architecture

### Layered Architecture

- **Controller**: REST API endpoints, request/response handling
- **Service**: Business logic, transaction management
- **Repository**: Data access layer using Spring Data JPA
- **Entity**: JPA mapped database entities
- **DTO**: Data transfer objects for API contracts

### Design Principles

- **SOLID Principles**
  - Single Responsibility: Each class has one reason to change
  - Open/Closed: Open for extension, closed for modification
  - Liskov Substitution: Service interfaces and implementations
  - Interface Segregation: Specific service interfaces
  - Dependency Inversion: Constructor injection for dependencies

- **Constructor Injection**: All dependencies injected via constructor using `@RequiredArgsConstructor`
- **DTO Pattern**: API contracts using DTOs, entities only for persistence
- **Global Exception Handling**: Centralized exception handling via `GlobalExceptionHandler`
- **Transactional Management**: Service layer marked with `@Transactional`

## Modules

### 1. User Management
- User entity with Role enum
- CRUD operations for users
- Password encryption with BCrypt

### 2. Program Management
- Admin can create, update, delete programs
- Program listing with filtering
- Teacher assignment to programs

### 3. Enrollment Management
- Student enrollment in programs
- Duplicate enrollment prevention
- View enrolled programs

### 4. Session Management
- Create, update, delete sessions
- Meeting links and recording management
- Session scheduling

### 5. Attendance Management
- Mark attendance
- Track student attendance records
- Session-based attendance

### 6. Quiz Management
- Quiz creation and management
- Questions with multiple options
- Student submission tracking
- Score management

### 7. Notification Management
- Create notifications for users
- Mark notifications as read
- Filter unread notifications

## Technologies

- **Framework**: Spring Boot 3.2.0
- **Java Version**: Java 21
- **Database**: H2 (Development)
- **ORM**: Hibernate/Spring Data JPA
- **Security**: Spring Security + JWT
- **API Documentation**: Springdoc OpenAPI (Swagger)
- **Testing**: JUnit 5, Mockito
- **Build Tool**: Maven

## Getting Started

### Prerequisites
- Java 21+
- Maven 3.9+

### Build
```bash
cd backend
mvn clean install
```

### Run
```bash
mvn spring-boot:run
```

The application will start on `http://localhost:8080/api`

### Access Swagger UI
```
http://localhost:8080/api/swagger-ui.html
```

### Access H2 Console
```
http://localhost:8080/api/h2-console
```

## Configuration

Edit `src/main/resources/application.yml` to customize:
- Database URL and credentials
- JWT secret key and expiration
- Server port
- Logging levels

## API Endpoints

### Users
- `GET /api/users` - Get all users
- `GET /api/users/{id}` - Get user by ID
- `GET /api/users/username/{username}` - Get user by username
- `PUT /api/users/{id}` - Update user
- `DELETE /api/users/{id}` - Delete user

### Programs
- `GET /api/programs` - Get all programs
- `GET /api/programs/{id}` - Get program by ID
- `GET /api/programs/teacher/{teacherId}` - Get programs by teacher
- `POST /api/programs` - Create program
- `PUT /api/programs/{id}` - Update program
- `DELETE /api/programs/{id}` - Delete program

### Enrollments
- `GET /api/enrollments/{id}` - Get enrollment
- `GET /api/enrollments/student/{studentId}` - Get student enrollments
- `GET /api/enrollments/program/{programId}` - Get program enrollments
- `POST /api/enrollments` - Create enrollment
- `DELETE /api/enrollments/{id}` - Remove enrollment

### Sessions
- `GET /api/sessions` - Get all sessions
- `GET /api/sessions/{id}` - Get session by ID
- `GET /api/sessions/program/{programId}` - Get sessions by program
- `POST /api/sessions` - Create session
- `PUT /api/sessions/{id}` - Update session
- `DELETE /api/sessions/{id}` - Delete session

### Attendance
- `GET /api/attendance/{id}` - Get attendance
- `GET /api/attendance/student/{studentId}` - Get student attendance
- `GET /api/attendance/session/{sessionId}` - Get session attendance
- `POST /api/attendance` - Mark attendance
- `PUT /api/attendance/{id}` - Update attendance
- `DELETE /api/attendance/{id}` - Delete attendance

### Quiz/Assessment
- `GET /api/quizzes` - Get all quizzes
- `GET /api/quizzes/{id}` - Get quiz
- `GET /api/quizzes/program/{programId}` - Get program quizzes
- `POST /api/quizzes` - Create quiz
- `PUT /api/quizzes/{id}` - Update quiz
- `DELETE /api/quizzes/{id}` - Delete quiz
- Similar endpoints for `/questions` and `/submissions`

### Notifications
- `GET /api/notifications/user/{userId}` - Get user notifications
- `GET /api/notifications/user/{userId}/unread` - Get unread notifications
- `POST /api/notifications` - Create notification
- `PUT /api/notifications/{id}/mark-as-read` - Mark as read
- `DELETE /api/notifications/{id}` - Delete notification

## Testing

Run tests:
```bash
mvn test
```

Test template provided in `UserServiceImplTest` for reference.

## Code Standards

- **SOLID Principles**: Applied throughout
- **Constructor Injection**: All dependencies injected
- **DTOs**: Used for API contracts
- **Exception Handling**: Global exception handler
- **Transactional**: Service layer transactions
- **Logging**: Configured via application.yml
- **OpenAPI Documentation**: Swagger annotations on controllers

## Next Steps

1. Implement authentication module with login/registration
2. Add JWT filter for request validation
3. Implement business logic in service methods
4. Add unit tests with 80%+ coverage
5. Add database migration scripts
6. Add API rate limiting
7. Implement role-based access control (RBAC)
8. Add audit logging
9. Integrate with frontend
10. Deploy to production environment
