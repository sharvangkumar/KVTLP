package com.kvtlp.backend.enrollment.service.impl;

import com.kvtlp.backend.common.exception.BadRequestException;
import com.kvtlp.backend.common.exception.ResourceNotFoundException;
import com.kvtlp.backend.enrollment.dto.EnrollmentDTO;
import com.kvtlp.backend.enrollment.entity.Enrollment;
import com.kvtlp.backend.enrollment.repository.EnrollmentRepository;
import com.kvtlp.backend.enrollment.service.EnrollmentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class EnrollmentServiceImpl implements EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;

    public EnrollmentServiceImpl(EnrollmentRepository enrollmentRepository) {
        this.enrollmentRepository = enrollmentRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public EnrollmentDTO getEnrollmentById(Long id) {
        Enrollment enrollment = enrollmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found with id: " + id));
        return mapToDTO(enrollment);
    }

    @Override
    @Transactional(readOnly = true)
    public List<EnrollmentDTO> getEnrollmentsByStudentId(Long studentId) {
        return enrollmentRepository.findByStudentId(studentId).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<EnrollmentDTO> getEnrollmentsByProgramId(Long programId) {
        return enrollmentRepository.findByProgramId(programId).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    public EnrollmentDTO enrollStudent(EnrollmentDTO enrollmentDTO) {
        // Business logic will be implemented later
        return null;
    }

    @Override
    public void removeEnrollment(Long id) {
        Enrollment enrollment = enrollmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found with id: " + id));
        // Business logic will be implemented later
    }

    private EnrollmentDTO mapToDTO(Enrollment enrollment) {
        EnrollmentDTO dto = new EnrollmentDTO();
        dto.setId(enrollment.getId());
        dto.setStudentId(enrollment.getStudentId());
        dto.setProgramId(enrollment.getProgramId());
        dto.setEnrollmentDate(enrollment.getEnrollmentDate());
        dto.setCreatedAt(enrollment.getCreatedAt());
        dto.setUpdatedAt(enrollment.getUpdatedAt());
        return dto;
    }

}
