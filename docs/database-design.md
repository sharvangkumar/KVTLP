# Database Design

## USERS

id
username
email
password
role
active
created_at

---

## PROGRAMS

id
title
description
teacher_id
start_date
end_date

---

## ENROLLMENTS

id
student_id
program_id
enrollment_date

---

## SESSIONS

id
program_id
title
description
meeting_link
recording_link
start_time
end_time

---

## ATTENDANCE

id
student_id
session_id
status

---

## QUIZZES

id
program_id
title
total_marks

---

## QUESTIONS

id
quiz_id
question_text
option_a
option_b
option_c
option_d
correct_answer

---

## SUBMISSIONS

id
quiz_id
student_id
score

---

## NOTIFICATIONS

id
user_id
message
status
created_at
