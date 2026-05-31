import { apiClient } from './api';
import { Attendance } from '@types/index';

export const attendanceService = {
  getAttendanceByStudent: async (studentId: number): Promise<Attendance[]> => {
    const response = await apiClient.get<Attendance[]>(`/attendance/student/${studentId}`);
    return response.data;
  },

  getAttendanceBySession: async (sessionId: number): Promise<Attendance[]> => {
    const response = await apiClient.get<Attendance[]>(`/attendance/session/${sessionId}`);
    return response.data;
  },

  markAttendance: async (studentId: number, sessionId: number, status: string): Promise<Attendance> => {
    const response = await apiClient.post<Attendance>('/attendance', { studentId, sessionId, status });
    return response.data;
  },

  updateAttendance: async (id: number, status: string): Promise<void> => {
    await apiClient.put(`/attendance/${id}`, { status });
  },
};
