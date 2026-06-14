package com.kvtlp.backend.session.service.impl;

import com.kvtlp.backend.common.exception.BadRequestException;
import com.kvtlp.backend.common.exception.ResourceNotFoundException;
import com.kvtlp.backend.program.dto.ProgramDTO;
import com.kvtlp.backend.program.service.ProgramService;
import com.kvtlp.backend.session.dto.SessionDTO;
import com.kvtlp.backend.session.entity.MeetingProvider;
import com.kvtlp.backend.session.entity.Session;
import com.kvtlp.backend.session.repository.SessionRepository;
import com.kvtlp.backend.session.service.SessionNotificationDispatcher;
import com.kvtlp.backend.user.entity.User;
import com.kvtlp.backend.user.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InOrder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockedStatic;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("SessionServiceImpl Tests")
public class SessionServiceImplTest {

    @Mock
    private SessionRepository sessionRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ProgramService programService;

    @Mock
    private SessionNotificationDispatcher notificationDispatcher;

    @InjectMocks
    private SessionServiceImpl sessionService;

    private SecurityContext securityContext;
    private Authentication authentication;
    private MockedStatic<SecurityContextHolder> mockedSecurityContextHolder;

    @BeforeEach
    void setUp() {
        securityContext = mock(SecurityContext.class);
        authentication = mock(Authentication.class);
        mockedSecurityContextHolder = mockStatic(SecurityContextHolder.class);
        mockedSecurityContextHolder.when(SecurityContextHolder::getContext).thenReturn(securityContext);
        lenient().when(securityContext.getAuthentication()).thenReturn(authentication);
    }

    @AfterEach
    void tearDown() {
        mockedSecurityContextHolder.close();
    }

    private void asTeacher(String username) {
        lenient().when(authentication.getName()).thenReturn(username);
        doReturn(List.of(new SimpleGrantedAuthority("ROLE_TEACHER"))).when(authentication).getAuthorities();
    }

    private void asAdmin(String username) {
        lenient().when(authentication.getName()).thenReturn(username);
        doReturn(List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))).when(authentication).getAuthorities();
    }

    private SessionDTO buildSessionDTO(Long programId, LocalDateTime start, LocalDateTime end) {
        SessionDTO dto = new SessionDTO();
        dto.setProgramId(programId);
        dto.setTitle("Intro to Spring");
        dto.setDescription("Kickoff session");
        dto.setMeetingLink("https://meet.google.com/abc-defg-hij");
        dto.setStartTime(start);
        dto.setEndTime(end);
        dto.setMeetingProvider(MeetingProvider.GOOGLE_MEET);
        return dto;
    }

    // ---- createSession ----

    @Test
    @DisplayName("Should create a session when the teacher owns the program and notify other members")
    void testCreateSession_TeacherOwnsProgram_Success() {
        asTeacher("teacher1");

        User teacher = new User();
        teacher.setId(50L);
        when(userRepository.findByUsername("teacher1")).thenReturn(Optional.of(teacher));

        ProgramDTO program = new ProgramDTO();
        program.setId(1L);
        program.setTeacherId(50L);
        when(programService.getProgramById(1L)).thenReturn(program);

        LocalDateTime start = LocalDateTime.of(2026, 6, 20, 10, 0);
        LocalDateTime end = LocalDateTime.of(2026, 6, 20, 11, 0);
        SessionDTO dto = buildSessionDTO(1L, start, end);

        when(sessionRepository.save(any(Session.class))).thenAnswer(inv -> {
            Session s = inv.getArgument(0);
            s.setId(100L);
            return s;
        });

        SessionDTO result = sessionService.createSession(dto);

        assertNotNull(result);
        assertEquals(100L, result.getId());
        assertEquals("Intro to Spring", result.getTitle());
        assertEquals(MeetingProvider.GOOGLE_MEET, result.getMeetingProvider());

        verify(notificationDispatcher, times(1)).notifyRegisteredMembers(
                eq(1L), contains("New live session scheduled"), eq(50L));
    }

    @Test
    @DisplayName("Should throw AccessDeniedException when a teacher tries to create a session for a program they don't own")
    void testCreateSession_TeacherDoesNotOwnProgram_ThrowsAccessDenied() {
        asTeacher("teacher1");

        User teacher = new User();
        teacher.setId(50L);
        when(userRepository.findByUsername("teacher1")).thenReturn(Optional.of(teacher));

        ProgramDTO program = new ProgramDTO();
        program.setId(1L);
        program.setTeacherId(99L);
        when(programService.getProgramById(1L)).thenReturn(program);

        LocalDateTime start = LocalDateTime.of(2026, 6, 20, 10, 0);
        LocalDateTime end = LocalDateTime.of(2026, 6, 20, 11, 0);
        SessionDTO dto = buildSessionDTO(1L, start, end);

        assertThrows(AccessDeniedException.class, () -> sessionService.createSession(dto));

        verify(sessionRepository, never()).save(any());
        verify(notificationDispatcher, never()).notifyRegisteredMembers(any(), any(), any());
    }

    @Test
    @DisplayName("Should allow an admin to create a session regardless of program ownership")
    void testCreateSession_Admin_BypassesOwnershipCheck() {
        asAdmin("admin1");

        User admin = new User();
        admin.setId(1L);
        when(userRepository.findByUsername("admin1")).thenReturn(Optional.of(admin));

        LocalDateTime start = LocalDateTime.of(2026, 6, 20, 10, 0);
        LocalDateTime end = LocalDateTime.of(2026, 6, 20, 11, 0);
        SessionDTO dto = buildSessionDTO(1L, start, end);

        when(sessionRepository.save(any(Session.class))).thenAnswer(inv -> {
            Session s = inv.getArgument(0);
            s.setId(101L);
            return s;
        });

        SessionDTO result = sessionService.createSession(dto);

        assertNotNull(result);
        verify(programService, never()).getProgramById(any());
        verify(notificationDispatcher, times(1)).notifyRegisteredMembers(eq(1L), anyString(), eq(1L));
    }

    @Test
    @DisplayName("Should throw BadRequestException when end time is not after start time")
    void testCreateSession_EndTimeNotAfterStartTime_ThrowsBadRequest() {
        LocalDateTime start = LocalDateTime.of(2026, 6, 20, 10, 0);
        SessionDTO dto = buildSessionDTO(1L, start, start);

        assertThrows(BadRequestException.class, () -> sessionService.createSession(dto));

        verify(sessionRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should throw AccessDeniedException when the current user cannot be resolved")
    void testCreateSession_UserNotFound_ThrowsAccessDenied() {
        asTeacher("ghost");

        when(userRepository.findByUsername("ghost")).thenReturn(Optional.empty());

        LocalDateTime start = LocalDateTime.of(2026, 6, 20, 10, 0);
        LocalDateTime end = LocalDateTime.of(2026, 6, 20, 11, 0);
        SessionDTO dto = buildSessionDTO(1L, start, end);

        assertThrows(AccessDeniedException.class, () -> sessionService.createSession(dto));

        verify(sessionRepository, never()).save(any());
    }

    // ---- updateSession ----

    @Test
    @DisplayName("Should throw ResourceNotFoundException when updating a non-existent session")
    void testUpdateSession_NotFound_ThrowsResourceNotFound() {
        when(sessionRepository.findById(1L)).thenReturn(Optional.empty());

        SessionDTO dto = buildSessionDTO(1L, LocalDateTime.now(), LocalDateTime.now().plusHours(1));

        assertThrows(ResourceNotFoundException.class, () -> sessionService.updateSession(1L, dto));

        verify(sessionRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should reset reminderSent when the session start time changes")
    void testUpdateSession_ResetsReminderSentWhenStartTimeChanges() {
        asAdmin("admin1");

        User admin = new User();
        admin.setId(1L);
        when(userRepository.findByUsername("admin1")).thenReturn(Optional.of(admin));

        LocalDateTime oldStart = LocalDateTime.of(2026, 6, 20, 10, 0);
        LocalDateTime oldEnd = LocalDateTime.of(2026, 6, 20, 11, 0);

        Session existing = new Session();
        existing.setId(1L);
        existing.setProgramId(1L);
        existing.setTitle("Intro to Spring");
        existing.setMeetingLink("https://meet.google.com/abc-defg-hij");
        existing.setMeetingProvider(MeetingProvider.GOOGLE_MEET);
        existing.setStartTime(oldStart);
        existing.setEndTime(oldEnd);
        existing.setReminderSent(true);

        when(sessionRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(sessionRepository.save(any(Session.class))).thenAnswer(inv -> inv.getArgument(0));

        LocalDateTime newStart = oldStart.plusHours(1);
        LocalDateTime newEnd = oldEnd.plusHours(1);
        SessionDTO dto = buildSessionDTO(1L, newStart, newEnd);

        sessionService.updateSession(1L, dto);

        assertFalse(existing.isReminderSent());
        verify(sessionRepository, times(1)).save(existing);
    }

    @Test
    @DisplayName("Should not notify members when only the description changes")
    void testUpdateSession_OnlyDescriptionChanged_DoesNotNotify() {
        asAdmin("admin1");

        LocalDateTime start = LocalDateTime.of(2026, 6, 20, 10, 0);
        LocalDateTime end = LocalDateTime.of(2026, 6, 20, 11, 0);
        String meetingLink = "https://meet.google.com/abc-defg-hij";

        Session existing = new Session();
        existing.setId(1L);
        existing.setProgramId(1L);
        existing.setTitle("Intro to Spring");
        existing.setDescription("Old description");
        existing.setMeetingLink(meetingLink);
        existing.setMeetingProvider(MeetingProvider.GOOGLE_MEET);
        existing.setStartTime(start);
        existing.setEndTime(end);

        when(sessionRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(sessionRepository.save(any(Session.class))).thenAnswer(inv -> inv.getArgument(0));

        SessionDTO dto = buildSessionDTO(1L, start, end);
        dto.setMeetingLink(meetingLink);
        dto.setDescription("New description");

        sessionService.updateSession(1L, dto);

        assertEquals("New description", existing.getDescription());
        verify(notificationDispatcher, never()).notifyRegisteredMembers(any(), any(), any());
    }

    @Test
    @DisplayName("Should notify members when the schedule or meeting link changes")
    void testUpdateSession_ScheduleChanged_NotifiesMembers() {
        asAdmin("admin1");

        User admin = new User();
        admin.setId(1L);
        when(userRepository.findByUsername("admin1")).thenReturn(Optional.of(admin));

        LocalDateTime oldStart = LocalDateTime.of(2026, 6, 20, 10, 0);
        LocalDateTime oldEnd = LocalDateTime.of(2026, 6, 20, 11, 0);

        Session existing = new Session();
        existing.setId(1L);
        existing.setProgramId(1L);
        existing.setTitle("Intro to Spring");
        existing.setMeetingLink("https://meet.google.com/abc-defg-hij");
        existing.setMeetingProvider(MeetingProvider.GOOGLE_MEET);
        existing.setStartTime(oldStart);
        existing.setEndTime(oldEnd);

        when(sessionRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(sessionRepository.save(any(Session.class))).thenAnswer(inv -> inv.getArgument(0));

        LocalDateTime newStart = oldStart.plusDays(1);
        LocalDateTime newEnd = oldEnd.plusDays(1);
        SessionDTO dto = buildSessionDTO(1L, newStart, newEnd);

        sessionService.updateSession(1L, dto);

        verify(notificationDispatcher, times(1)).notifyRegisteredMembers(
                eq(1L), contains("Session updated"), eq(1L));
    }

    // ---- deleteSession ----

    @Test
    @DisplayName("Should throw ResourceNotFoundException when deleting a non-existent session")
    void testDeleteSession_NotFound_ThrowsResourceNotFound() {
        when(sessionRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> sessionService.deleteSession(1L));

        verify(sessionRepository, never()).delete(any());
    }

    @Test
    @DisplayName("Should notify members before removing the session")
    void testDeleteSession_NotifiesBeforeRemoval() {
        asAdmin("admin1");

        User admin = new User();
        admin.setId(1L);
        when(userRepository.findByUsername("admin1")).thenReturn(Optional.of(admin));

        Session existing = new Session();
        existing.setId(1L);
        existing.setProgramId(1L);
        existing.setTitle("Intro to Spring");
        existing.setStartTime(LocalDateTime.of(2026, 6, 20, 10, 0));
        existing.setEndTime(LocalDateTime.of(2026, 6, 20, 11, 0));
        existing.setMeetingProvider(MeetingProvider.GOOGLE_MEET);

        when(sessionRepository.findById(1L)).thenReturn(Optional.of(existing));

        sessionService.deleteSession(1L);

        InOrder inOrder = inOrder(notificationDispatcher, sessionRepository);
        inOrder.verify(notificationDispatcher).notifyRegisteredMembers(eq(1L), contains("Session cancelled"), eq(1L));
        inOrder.verify(sessionRepository).delete(existing);
    }

}
