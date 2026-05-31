package com.kvtlp.backend.attendance.service.impl;

import com.kvtlp.backend.common.exception.ResourceNotFoundException;
import com.kvtlp.backend.attendance.dto.AttendanceDTO;
import com.kvtlp.backend.attendance.entity.Attendance;
import com.kvtlp.backend.attendance.repository.AttendanceRepository;
import com.kvtlp.backend.attendance.service.AttendanceService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class AttendanceServiceImpl implements AttendanceService {

    private final AttendanceRepository attendanceRepository;

    public AttendanceServiceImpl(AttendanceRepository attendanceRepository) {
        this.attendanceRepository = attendanceRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public AttendanceDTO getAttendanceById(Long id) {
        Attendance attendance = attendanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Attendance not found with id: " + id));
        return mapToDTO(attendance);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendanceDTO> getAttendanceByStudentId(Long studentId) {
        return attendanceRepository.findByStudentId(studentId).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendanceDTO> getAttendanceBySessionId(Long sessionId) {
        return attendanceRepository.findBySessionId(sessionId).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    public AttendanceDTO markAttendance(AttendanceDTO attendanceDTO) {
        // Business logic will be implemented later
        return null;
    }

    @Override
    public void updateAttendance(Long id, AttendanceDTO attendanceDTO) {
        Attendance attendance = attendanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Attendance not found with id: " + id));
        // Business logic will be implemented later
    }

    @Override
    public void deleteAttendance(Long id) {
        Attendance attendance = attendanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Attendance not found with id: " + id));
        // Business logic will be implemented later
    }

    private AttendanceDTO mapToDTO(Attendance attendance) {
        AttendanceDTO dto = new AttendanceDTO();
        dto.setId(attendance.getId());
        dto.setStudentId(attendance.getStudentId());
        dto.setSessionId(attendance.getSessionId());
        dto.setStatus(attendance.getStatus());
        dto.setCreatedAt(attendance.getCreatedAt());
        dto.setUpdatedAt(attendance.getUpdatedAt());
        return dto;
    }

}
