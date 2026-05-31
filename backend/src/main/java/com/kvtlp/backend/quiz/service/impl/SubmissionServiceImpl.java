package com.kvtlp.backend.quiz.service.impl;

import com.kvtlp.backend.common.exception.ResourceNotFoundException;
import com.kvtlp.backend.quiz.dto.SubmissionDTO;
import com.kvtlp.backend.quiz.entity.Submission;
import com.kvtlp.backend.quiz.repository.SubmissionRepository;
import com.kvtlp.backend.quiz.service.SubmissionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class SubmissionServiceImpl implements SubmissionService {

    private final SubmissionRepository submissionRepository;

    public SubmissionServiceImpl(SubmissionRepository submissionRepository) {
        this.submissionRepository = submissionRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public SubmissionDTO getSubmissionById(Long id) {
        Submission submission = submissionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Submission not found with id: " + id));
        return mapToDTO(submission);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SubmissionDTO> getSubmissionsByQuizId(Long quizId) {
        return submissionRepository.findByQuizId(quizId).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<SubmissionDTO> getSubmissionsByStudentId(Long studentId) {
        return submissionRepository.findByStudentId(studentId).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    public SubmissionDTO submitQuiz(SubmissionDTO submissionDTO) {
        // Business logic will be implemented later
        return null;
    }

    @Override
    public void updateSubmission(Long id, SubmissionDTO submissionDTO) {
        Submission submission = submissionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Submission not found with id: " + id));
        // Business logic will be implemented later
    }

    @Override
    public void deleteSubmission(Long id) {
        Submission submission = submissionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Submission not found with id: " + id));
        // Business logic will be implemented later
    }

    private SubmissionDTO mapToDTO(Submission submission) {
        SubmissionDTO dto = new SubmissionDTO();
        dto.setId(submission.getId());
        dto.setQuizId(submission.getQuizId());
        dto.setStudentId(submission.getStudentId());
        dto.setScore(submission.getScore());
        dto.setCreatedAt(submission.getCreatedAt());
        dto.setUpdatedAt(submission.getUpdatedAt());
        return dto;
    }

}
