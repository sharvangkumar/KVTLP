import { apiClient } from './api';
import { Quiz, Question, Submission } from '@types/index';

export const quizService = {
  getAllQuizzes: async (): Promise<Quiz[]> => {
    const response = await apiClient.get<Quiz[]>('/quizzes');
    return response.data;
  },

  getQuizzesByProgram: async (programId: number): Promise<Quiz[]> => {
    const response = await apiClient.get<Quiz[]>(`/quizzes/program/${programId}`);
    return response.data;
  },

  createQuiz: async (quiz: Omit<Quiz, 'id' | 'createdAt' | 'updatedAt'>): Promise<Quiz> => {
    const response = await apiClient.post<Quiz>('/quizzes', quiz);
    return response.data;
  },

  updateQuiz: async (id: number, quiz: Partial<Quiz>): Promise<void> => {
    await apiClient.put(`/quizzes/${id}`, quiz);
  },

  deleteQuiz: async (id: number): Promise<void> => {
    await apiClient.delete(`/quizzes/${id}`);
  },

  getQuestionsByQuiz: async (quizId: number): Promise<Question[]> => {
    const response = await apiClient.get<Question[]>(`/questions/quiz/${quizId}`);
    return response.data;
  },

  createQuestion: async (question: Omit<Question, 'id'>): Promise<Question> => {
    const response = await apiClient.post<Question>('/questions', question);
    return response.data;
  },

  deleteQuestion: async (id: number): Promise<void> => {
    await apiClient.delete(`/questions/${id}`);
  },

  getSubmissionsByStudent: async (studentId: number): Promise<Submission[]> => {
    const response = await apiClient.get<Submission[]>(`/submissions/student/${studentId}`);
    return response.data;
  },

  getSubmissionsByQuiz: async (quizId: number): Promise<Submission[]> => {
    const response = await apiClient.get<Submission[]>(`/submissions/quiz/${quizId}`);
    return response.data;
  },

  submitQuiz: async (quizId: number, studentId: number, score: number): Promise<Submission> => {
    const response = await apiClient.post<Submission>('/submissions', { quizId, studentId, score });
    return response.data;
  },
};
