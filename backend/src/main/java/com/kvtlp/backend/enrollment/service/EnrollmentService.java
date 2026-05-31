package com.kvtlp.backend.enrollment.service;

import com.kvtlp.backend.enrollment.dto.EnrollmentDTO;

import java.util.List;

public interface EnrollmentService {

    EnrollmentDTO getEnrollmentById(Long id);

    List<EnrollmentDTO> getEnrollmentsByStudentId(Long studentId);

    List<EnrollmentDTO> getEnrollmentsByProgramId(Long programId);

    EnrollmentDTO enrollStudent(EnrollmentDTO enrollmentDTO);

    void removeEnrollment(Long id);

}
