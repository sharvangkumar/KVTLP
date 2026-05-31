import { apiClient } from './api';
import { Session } from '@types/index';

export const sessionService = {
  getAllSessions: async (): Promise<Session[]> => {
    const response = await apiClient.get<Session[]>('/sessions');
    return response.data;
  },

  getSessionsByProgram: async (programId: number): Promise<Session[]> => {
    const response = await apiClient.get<Session[]>(`/sessions/program/${programId}`);
    return response.data;
  },

  getSessionById: async (id: number): Promise<Session> => {
    const response = await apiClient.get<Session>(`/sessions/${id}`);
    return response.data;
  },

  createSession: async (session: Omit<Session, 'id' | 'createdAt' | 'updatedAt'>): Promise<Session> => {
    const response = await apiClient.post<Session>('/sessions', session);
    return response.data;
  },

  updateSession: async (id: number, session: Partial<Session>): Promise<void> => {
    await apiClient.put(`/sessions/${id}`, session);
  },

  deleteSession: async (id: number): Promise<void> => {
    await apiClient.delete(`/sessions/${id}`);
  },
};
