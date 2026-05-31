package com.kvtlp.backend.quiz.service.impl;

import com.kvtlp.backend.common.exception.ResourceNotFoundException;
import com.kvtlp.backend.quiz.dto.QuizDTO;
import com.kvtlp.backend.quiz.entity.Quiz;
import com.kvtlp.backend.quiz.repository.QuizRepository;
import com.kvtlp.backend.quiz.service.QuizService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class QuizServiceImpl implements QuizService {

    private final QuizRepository quizRepository;

    public QuizServiceImpl(QuizRepository quizRepository) {
        this.quizRepository = quizRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public QuizDTO getQuizById(Long id) {
        Quiz quiz = quizRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found with id: " + id));
        return mapToDTO(quiz);
    }

    @Override
    @Transactional(readOnly = true)
    public List<QuizDTO> getQuizzesByProgramId(Long programId) {
        return quizRepository.findByProgramId(programId).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<QuizDTO> getAllQuizzes() {
        return quizRepository.findAll().stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    public QuizDTO createQuiz(QuizDTO quizDTO) {
        // Business logic will be implemented later
        return null;
    }

    @Override
    public void updateQuiz(Long id, QuizDTO quizDTO) {
        Quiz quiz = quizRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found with id: " + id));
        // Business logic will be implemented later
    }

    @Override
    public void deleteQuiz(Long id) {
        Quiz quiz = quizRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found with id: " + id));
        // Business logic will be implemented later
    }

    private QuizDTO mapToDTO(Quiz quiz) {
        QuizDTO dto = new QuizDTO();
        dto.setId(quiz.getId());
        dto.setProgramId(quiz.getProgramId());
        dto.setTitle(quiz.getTitle());
        dto.setTotalMarks(quiz.getTotalMarks());
        dto.setCreatedAt(quiz.getCreatedAt());
        dto.setUpdatedAt(quiz.getUpdatedAt());
        return dto;
    }

}
