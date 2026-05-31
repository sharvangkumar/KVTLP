# Authentication

POST /api/auth/register

Request

{
"username":"john",
"email":"john@test.com",
"password":"password"
}

Response

{
"token":"jwt"
}

---

POST /api/auth/login

Request

{
"username":"john",
"password":"password"
}

Response

{
"token":"jwt"
}

---

# Programs

GET /api/programs

POST /api/programs

PUT /api/programs/{id}

DELETE /api/programs/{id}

---

# Enrollment

POST /api/enrollments

GET /api/enrollments/student/{studentId}

---

# Sessions

GET /api/sessions

POST /api/sessions

PUT /api/sessions/{id}

DELETE /api/sessions/{id}

---

# Assessments

POST /api/quizzes

GET /api/quizzes

POST /api/submissions

GET /api/submissions/{studentId}

---

# Attendance

POST /api/attendance

GET /api/attendance/student/{studentId}

---

# Notifications

GET /api/notifications

POST /api/notifications
