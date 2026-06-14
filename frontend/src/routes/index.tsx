import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { PrivateRoute, RoleProtectedRoute } from '@utils/ProtectedRoute';

import LoginPage from '@pages/LoginPage';
import RegisterPage from '@pages/RegisterPage';
import UnauthorizedPage from '@pages/UnauthorizedPage';
import DashboardLayout from '@components/layout/DashboardLayout';
import DashboardHomePage from '@pages/DashboardHomePage';
import ProgramListPage from '@pages/ProgramListPage';
import EnrollmentsPage from '@pages/EnrollmentsPage';
import SessionsPage from '@pages/SessionsPage';
import SessionCalendarPage from '@pages/SessionCalendarPage';
import AttendancePage from '@pages/AttendancePage';
import QuizzesPage from '@pages/QuizzesPage';
import NotificationsPage from '@pages/NotificationsPage';
import UsersPage from '@pages/UsersPage';
import ReportsPage from '@pages/ReportsPage';
import StudentsPage from '@pages/StudentsPage';

export const AppRoutes: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <DashboardLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<DashboardHomePage />} />
          <Route path="programs" element={<ProgramListPage />} />
          <Route path="sessions" element={<SessionsPage />} />
          <Route path="sessions/calendar" element={<SessionCalendarPage />} />
          <Route path="attendance" element={<AttendancePage />} />
          <Route path="quizzes" element={<QuizzesPage />} />
          <Route path="notifications" element={<NotificationsPage />} />

          {/* Student only */}
          <Route path="enrollments" element={
            <RoleProtectedRoute requiredRoles={['ROLE_STUDENT']}>
              <EnrollmentsPage />
            </RoleProtectedRoute>
          } />

          {/* Teacher only */}
          <Route path="students" element={
            <RoleProtectedRoute requiredRoles={['ROLE_TEACHER', 'ROLE_ADMIN']}>
              <StudentsPage />
            </RoleProtectedRoute>
          } />

          {/* Admin only */}
          <Route path="users" element={
            <RoleProtectedRoute requiredRoles={['ROLE_ADMIN']}>
              <UsersPage />
            </RoleProtectedRoute>
          } />
          <Route path="reports" element={
            <RoleProtectedRoute requiredRoles={['ROLE_ADMIN']}>
              <ReportsPage />
            </RoleProtectedRoute>
          } />
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default AppRoutes;
