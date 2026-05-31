package com.kvtlp.backend.quiz.service;

import com.kvtlp.backend.quiz.dto.QuizDTO;

import java.util.List;

public interface QuizService {

    QuizDTO getQuizById(Long id);

    List<QuizDTO> getQuizzesByProgramId(Long programId);

    List<QuizDTO> getAllQuizzes();

    QuizDTO createQuiz(QuizDTO quizDTO);

    void updateQuiz(Long id, QuizDTO quizDTO);

    void deleteQuiz(Long id);

}
