package com.kvtlp.backend.quiz.service;

import com.kvtlp.backend.quiz.dto.SubmissionDTO;

import java.util.List;

public interface SubmissionService {

    SubmissionDTO getSubmissionById(Long id);

    List<SubmissionDTO> getSubmissionsByQuizId(Long quizId);

    List<SubmissionDTO> getSubmissionsByStudentId(Long studentId);

    SubmissionDTO submitQuiz(SubmissionDTO submissionDTO);

    void updateSubmission(Long id, SubmissionDTO submissionDTO);

    void deleteSubmission(Long id);

}
