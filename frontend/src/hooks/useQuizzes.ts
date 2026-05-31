import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { quizService } from '@services/quizService';

export const useAllQuizzes = () =>
  useQuery({ queryKey: ['quizzes'], queryFn: quizService.getAllQuizzes });

export const useQuizzesByProgram = (programId: number) =>
  useQuery({
    queryKey: ['quizzes', 'program', programId],
    queryFn: () => quizService.getQuizzesByProgram(programId),
    enabled: !!programId,
  });

export const useQuestionsByQuiz = (quizId: number) =>
  useQuery({
    queryKey: ['questions', quizId],
    queryFn: () => quizService.getQuestionsByQuiz(quizId),
    enabled: !!quizId,
  });

export const useSubmissionsByStudent = (studentId: number) =>
  useQuery({
    queryKey: ['submissions', 'student', studentId],
    queryFn: () => quizService.getSubmissionsByStudent(studentId),
    enabled: !!studentId,
  });

export const useSubmissionsByQuiz = (quizId: number) =>
  useQuery({
    queryKey: ['submissions', 'quiz', quizId],
    queryFn: () => quizService.getSubmissionsByQuiz(quizId),
    enabled: !!quizId,
  });

export const useCreateQuiz = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: quizService.createQuiz,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['quizzes'] }),
  });
};

export const useDeleteQuiz = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: quizService.deleteQuiz,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['quizzes'] }),
  });
};

export const useCreateQuestion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: quizService.createQuestion,
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['questions', vars.quizId] }),
  });
};

export const useDeleteQuestion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: quizService.deleteQuestion,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['questions'] }),
  });
};

export const useSubmitQuiz = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ quizId, studentId, score }: { quizId: number; studentId: number; score: number }) =>
      quizService.submitQuiz(quizId, studentId, score),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['submissions'] }),
  });
};
