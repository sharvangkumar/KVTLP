import { apiClient } from './api';
import { Notification } from '@types/index';

export const notificationService = {
  getByUser: async (userId: number): Promise<Notification[]> => {
    const response = await apiClient.get<Notification[]>(`/notifications/user/${userId}`);
    return response.data;
  },

  getUnread: async (userId: number): Promise<Notification[]> => {
    const response = await apiClient.get<Notification[]>(`/notifications/user/${userId}/unread`);
    return response.data;
  },

  markAsRead: async (id: number): Promise<void> => {
    await apiClient.put(`/notifications/${id}/mark-as-read`);
  },

  create: async (userId: number, message: string): Promise<Notification> => {
    const response = await apiClient.post<Notification>('/notifications', { userId, message, status: 'UNREAD' });
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/notifications/${id}`);
  },
};
