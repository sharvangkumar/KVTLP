package com.kvtlp.backend.attendance.service;

import com.kvtlp.backend.attendance.dto.AttendanceDTO;

import java.util.List;

public interface AttendanceService {

    AttendanceDTO getAttendanceById(Long id);

    List<AttendanceDTO> getAttendanceByStudentId(Long studentId);

    List<AttendanceDTO> getAttendanceBySessionId(Long sessionId);

    AttendanceDTO markAttendance(AttendanceDTO attendanceDTO);

    void updateAttendance(Long id, AttendanceDTO attendanceDTO);

    void deleteAttendance(Long id);

}
