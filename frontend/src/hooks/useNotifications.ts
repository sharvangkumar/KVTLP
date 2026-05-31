import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '@services/notificationService';

export const useNotifications = (userId: number) =>
  useQuery({
    queryKey: ['notifications', userId],
    queryFn: () => notificationService.getByUser(userId),
    enabled: !!userId,
    refetchInterval: 30000,
  });

export const useMarkAsRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationService.markAsRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
};

export const useDeleteNotification = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationService.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
};

export const useCreateNotification = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, message }: { userId: number; message: string }) =>
      notificationService.create(userId, message),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
};
