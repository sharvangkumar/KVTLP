package com.kvtlp.backend.session.service.impl;

import com.kvtlp.backend.common.exception.ResourceNotFoundException;
import com.kvtlp.backend.session.dto.SessionDTO;
import com.kvtlp.backend.session.entity.Session;
import com.kvtlp.backend.session.repository.SessionRepository;
import com.kvtlp.backend.session.service.SessionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class SessionServiceImpl implements SessionService {

    private final SessionRepository sessionRepository;

    public SessionServiceImpl(SessionRepository sessionRepository) {
        this.sessionRepository = sessionRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public SessionDTO getSessionById(Long id) {
        Session session = sessionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found with id: " + id));
        return mapToDTO(session);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SessionDTO> getSessionsByProgramId(Long programId) {
        return sessionRepository.findByProgramId(programId).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<SessionDTO> getAllSessions() {
        return sessionRepository.findAll().stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    public SessionDTO createSession(SessionDTO sessionDTO) {
        // Business logic will be implemented later
        return null;
    }

    @Override
    public void updateSession(Long id, SessionDTO sessionDTO) {
        Session session = sessionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found with id: " + id));
        // Business logic will be implemented later
    }

    @Override
    public void deleteSession(Long id) {
        Session session = sessionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found with id: " + id));
        // Business logic will be implemented later
    }

    private SessionDTO mapToDTO(Session session) {
        SessionDTO dto = new SessionDTO();
        dto.setId(session.getId());
        dto.setProgramId(session.getProgramId());
        dto.setTitle(session.getTitle());
        dto.setDescription(session.getDescription());
        dto.setMeetingLink(session.getMeetingLink());
        dto.setRecordingLink(session.getRecordingLink());
        dto.setStartTime(session.getStartTime());
        dto.setEndTime(session.getEndTime());
        dto.setCreatedAt(session.getCreatedAt());
        dto.setUpdatedAt(session.getUpdatedAt());
        return dto;
    }

}
