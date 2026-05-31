package com.kvtlp.backend.quiz.service;

import com.kvtlp.backend.quiz.dto.QuestionDTO;

import java.util.List;

public interface QuestionService {

    QuestionDTO getQuestionById(Long id);

    List<QuestionDTO> getQuestionsByQuizId(Long quizId);

    QuestionDTO createQuestion(QuestionDTO questionDTO);

    void updateQuestion(Long id, QuestionDTO questionDTO);

    void deleteQuestion(Long id);

}
