import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { programService } from '@services/programService';

export const usePrograms = () =>
  useQuery({ queryKey: ['programs'], queryFn: programService.getPrograms, staleTime: 5 * 60 * 1000 });

export const useProgramsByTeacher = (teacherId: number) =>
  useQuery({
    queryKey: ['programs', 'teacher', teacherId],
    queryFn: () => programService.getProgramsByTeacher(teacherId),
    enabled: !!teacherId,
  });

export const useCreateProgram = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: programService.createProgram,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['programs'] }),
  });
};

export const useUpdateProgram = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => programService.updateProgram(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['programs'] }),
  });
};

export const useDeleteProgram = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: programService.deleteProgram,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['programs'] }),
  });
};

export const useEnrollMutation = (studentId: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (programId: number) => programService.enrollInProgram(studentId, programId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['enrollments'] }),
  });
};
