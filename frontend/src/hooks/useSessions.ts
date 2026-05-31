import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sessionService } from '@services/sessionService';

export const useAllSessions = () =>
  useQuery({ queryKey: ['sessions'], queryFn: sessionService.getAllSessions });

export const useSessionsByProgram = (programId: number) =>
  useQuery({
    queryKey: ['sessions', 'program', programId],
    queryFn: () => sessionService.getSessionsByProgram(programId),
    enabled: !!programId,
  });

export const useCreateSession = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: sessionService.createSession,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['sessions'] }),
  });
};

export const useUpdateSession = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => sessionService.updateSession(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['sessions'] }),
  });
};

export const useDeleteSession = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: sessionService.deleteSession,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['sessions'] }),
  });
};
