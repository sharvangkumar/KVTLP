import { apiClient } from './api';
import { Enrollment } from '@types/index';

export const enrollmentService = {
  getEnrollmentsByStudent: async (studentId: number): Promise<Enrollment[]> => {
    const response = await apiClient.get<Enrollment[]>(`/enrollments/student/${studentId}`);
    return response.data;
  },

  getEnrollmentsByProgram: async (programId: number): Promise<Enrollment[]> => {
    const response = await apiClient.get<Enrollment[]>(`/enrollments/program/${programId}`);
    return response.data;
  },

  enroll: async (studentId: number, programId: number): Promise<Enrollment> => {
    const response = await apiClient.post<Enrollment>('/enrollments', { studentId, programId });
    return response.data;
  },

  removeEnrollment: async (id: number): Promise<void> => {
    await apiClient.delete(`/enrollments/${id}`);
  },
};
