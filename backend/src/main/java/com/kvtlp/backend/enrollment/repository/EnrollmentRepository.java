package com.kvtlp.backend.enrollment.repository;

import com.kvtlp.backend.enrollment.entity.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {

    List<Enrollment> findByStudentId(Long studentId);

    List<Enrollment> findByProgramId(Long programId);

    Optional<Enrollment> findByStudentIdAndProgramId(Long studentId, Long programId);

    boolean existsByStudentIdAndProgramId(Long studentId, Long programId);

}
