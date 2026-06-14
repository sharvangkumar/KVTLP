package com.kvtlp.backend.session.service.impl;

import com.kvtlp.backend.common.exception.BadRequestException;
import com.kvtlp.backend.common.exception.ResourceNotFoundException;
import com.kvtlp.backend.program.service.ProgramService;
import com.kvtlp.backend.session.dto.SessionDTO;
import com.kvtlp.backend.session.entity.Session;
import com.kvtlp.backend.session.repository.SessionRepository;
import com.kvtlp.backend.session.service.SessionNotificationDispatcher;
import com.kvtlp.backend.session.service.SessionService;
import com.kvtlp.backend.user.entity.User;
import com.kvtlp.backend.user.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
@Transactional
public class SessionServiceImpl implements SessionService {

    private final SessionRepository sessionRepository;
    private final UserRepository userRepository;
    private final ProgramService programService;
    private final SessionNotificationDispatcher notificationDispatcher;

    public SessionServiceImpl(SessionRepository sessionRepository,
                               UserRepository userRepository,
                               ProgramService programService,
                               SessionNotificationDispatcher notificationDispatcher) {
        this.sessionRepository = sessionRepository;
        this.userRepository = userRepository;
        this.programService = programService;
        this.notificationDispatcher = notificationDispatcher;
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
        validateTimes(sessionDTO);
        assertCallerCanManage(sessionDTO.getProgramId());

        Session session = new Session();
        applyFields(session, sessionDTO);

        Session saved = sessionRepository.save(session);

        notificationDispatcher.notifyRegisteredMembers(
                saved.getProgramId(),
                "New live session scheduled: " + saved.getTitle() + " on " + saved.getStartTime(),
                resolveCurrentUserId());

        return mapToDTO(saved);
    }

    @Override
    public void updateSession(Long id, SessionDTO sessionDTO) {
        Session session = sessionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found with id: " + id));

        validateTimes(sessionDTO);
        assertCallerCanManage(session.getProgramId());

        boolean scheduleChanged = !session.getStartTime().equals(sessionDTO.getStartTime())
                || !session.getEndTime().equals(sessionDTO.getEndTime())
                || !Objects.equals(session.getMeetingLink(), sessionDTO.getMeetingLink());
        boolean startTimeChanged = !session.getStartTime().equals(sessionDTO.getStartTime());

        applyFields(session, sessionDTO);
        if (startTimeChanged) {
            session.setReminderSent(false);
        }

        Session saved = sessionRepository.save(session);

        if (scheduleChanged) {
            notificationDispatcher.notifyRegisteredMembers(
                    saved.getProgramId(),
                    "Session updated: " + saved.getTitle() + " - new time/link details available",
                    resolveCurrentUserId());
        }
    }

    @Override
    public void deleteSession(Long id) {
        Session session = sessionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found with id: " + id));

        assertCallerCanManage(session.getProgramId());

        notificationDispatcher.notifyRegisteredMembers(
                session.getProgramId(),
                "Session cancelled: " + session.getTitle() + " (was scheduled for " + session.getStartTime() + ")",
                resolveCurrentUserId());

        sessionRepository.delete(session);
    }

    private void validateTimes(SessionDTO sessionDTO) {
        if (!sessionDTO.getEndTime().isAfter(sessionDTO.getStartTime())) {
            throw new BadRequestException("End time must be after start time");
        }
    }

    private void applyFields(Session session, SessionDTO dto) {
        session.setProgramId(dto.getProgramId());
        session.setTitle(dto.getTitle());
        session.setDescription(dto.getDescription());
        session.setMeetingLink(dto.getMeetingLink());
        session.setRecordingLink(dto.getRecordingLink());
        session.setStartTime(dto.getStartTime());
        session.setEndTime(dto.getEndTime());
        session.setMeetingProvider(dto.getMeetingProvider());
    }

    private void assertCallerCanManage(Long programId) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_ADMIN"));
        if (isAdmin) {
            return;
        }

        Long currentUserId = resolveCurrentUserId();
        Long teacherId = programService.getProgramById(programId).getTeacherId();
        if (!currentUserId.equals(teacherId)) {
            throw new AccessDeniedException("You do not have permission to manage sessions for this program");
        }
    }

    private Long resolveCurrentUserId() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .map(User::getId)
                .orElseThrow(() -> new AccessDeniedException("Unable to resolve current user"));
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
        dto.setMeetingProvider(session.getMeetingProvider());
        dto.setReminderSent(session.isReminderSent());
        dto.setCreatedAt(session.getCreatedAt());
        dto.setUpdatedAt(session.getUpdatedAt());
        return dto;
    }

}
