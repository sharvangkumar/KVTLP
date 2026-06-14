export enum UserRole {
  ROLE_ADMIN = 'ROLE_ADMIN',
  ROLE_TEACHER = 'ROLE_TEACHER',
  ROLE_STUDENT = 'ROLE_STUDENT',
}

export interface User {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  id: number;
  username: string;
  email: string;
  role: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
}

export interface Program {
  id: number;
  title: string;
  description: string;
  teacherId: number;
  startDate: string;
  endDate: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Enrollment {
  id: number;
  studentId: number;
  programId: number;
  enrollmentDate: string;
  createdAt?: string;
  updatedAt?: string;
}

export enum MeetingProvider {
  GOOGLE_MEET = 'GOOGLE_MEET',
  ZOOM = 'ZOOM',
  MICROSOFT_TEAMS = 'MICROSOFT_TEAMS',
  OTHER = 'OTHER',
}

export interface Session {
  id: number;
  programId: number;
  title: string;
  description: string;
  meetingLink: string;
  recordingLink: string;
  startTime: string;
  endTime: string;
  meetingProvider: MeetingProvider;
  reminderSent?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Attendance {
  id: number;
  studentId: number;
  sessionId: number;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Quiz {
  id: number;
  programId: number;
  title: string;
  totalMarks: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Question {
  id: number;
  quizId: number;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
}

export interface Submission {
  id: number;
  quizId: number;
  studentId: number;
  score: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Notification {
  id: number;
  userId: number;
  message: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}
