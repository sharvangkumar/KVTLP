import { apiClient } from './api';
import { Program, Enrollment } from '@types/index';

export const programService = {
  getPrograms: async (): Promise<Program[]> => {
    const response = await apiClient.get<Program[]>('/programs');
    return response.data;
  },

  getProgramById: async (id: number): Promise<Program> => {
    const response = await apiClient.get<Program>(`/programs/${id}`);
    return response.data;
  },

  getProgramsByTeacher: async (teacherId: number): Promise<Program[]> => {
    const response = await apiClient.get<Program[]>(`/programs/teacher/${teacherId}`);
    return response.data;
  },

  createProgram: async (program: Omit<Program, 'id' | 'createdAt' | 'updatedAt'>): Promise<Program> => {
    const response = await apiClient.post<Program>('/programs', program);
    return response.data;
  },

  updateProgram: async (id: number, program: Partial<Program>): Promise<void> => {
    await apiClient.put(`/programs/${id}`, program);
  },

  deleteProgram: async (id: number): Promise<void> => {
    await apiClient.delete(`/programs/${id}`);
  },

  enrollInProgram: async (studentId: number, programId: number): Promise<Enrollment> => {
    const response = await apiClient.post<Enrollment>('/enrollments', { studentId, programId });
    return response.data;
  },
};
