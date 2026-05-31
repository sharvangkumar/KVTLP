import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { enrollmentService } from '@services/enrollmentService';

export const useEnrollmentsByStudent = (studentId: number) =>
  useQuery({
    queryKey: ['enrollments', 'student', studentId],
    queryFn: () => enrollmentService.getEnrollmentsByStudent(studentId),
    enabled: !!studentId,
  });

export const useEnrollmentsByProgram = (programId: number) =>
  useQuery({
    queryKey: ['enrollments', 'program', programId],
    queryFn: () => enrollmentService.getEnrollmentsByProgram(programId),
    enabled: !!programId,
  });

export const useRemoveEnrollment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: enrollmentService.removeEnrollment,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['enrollments'] }),
  });
};
