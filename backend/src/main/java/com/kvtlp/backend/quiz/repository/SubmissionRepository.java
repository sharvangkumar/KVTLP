package com.kvtlp.backend.quiz.repository;

import com.kvtlp.backend.quiz.entity.Submission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SubmissionRepository extends JpaRepository<Submission, Long> {

    List<Submission> findByQuizId(Long quizId);

    List<Submission> findByStudentId(Long studentId);

    Optional<Submission> findByQuizIdAndStudentId(Long quizId, Long studentId);

}
