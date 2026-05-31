import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { attendanceService } from '@services/attendanceService';

export const useAttendanceByStudent = (studentId: number) =>
  useQuery({
    queryKey: ['attendance', 'student', studentId],
    queryFn: () => attendanceService.getAttendanceByStudent(studentId),
    enabled: !!studentId,
  });

export const useAttendanceBySession = (sessionId: number) =>
  useQuery({
    queryKey: ['attendance', 'session', sessionId],
    queryFn: () => attendanceService.getAttendanceBySession(sessionId),
    enabled: !!sessionId,
  });

export const useMarkAttendance = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ studentId, sessionId, status }: { studentId: number; sessionId: number; status: string }) =>
      attendanceService.markAttendance(studentId, sessionId, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['attendance'] }),
  });
};

export const useUpdateAttendance = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      attendanceService.updateAttendance(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['attendance'] }),
  });
};
