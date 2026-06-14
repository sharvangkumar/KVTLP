package com.kvtlp.backend.session.scheduler;

import com.kvtlp.backend.session.entity.MeetingProvider;
import com.kvtlp.backend.session.entity.Session;
import com.kvtlp.backend.session.repository.SessionRepository;
import com.kvtlp.backend.session.service.SessionNotificationDispatcher;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("SessionReminderScheduler Tests")
class SessionReminderSchedulerTest {

    @Mock
    private SessionRepository sessionRepository;

    @Mock
    private SessionNotificationDispatcher notificationDispatcher;

    private SessionReminderScheduler scheduler;

    @BeforeEach
    void setUp() {
        scheduler = new SessionReminderScheduler(sessionRepository, notificationDispatcher, 60L);
    }

    private Session buildSession(Long id, Long programId, String title, LocalDateTime startTime) {
        Session session = new Session();
        session.setId(id);
        session.setProgramId(programId);
        session.setTitle(title);
        session.setStartTime(startTime);
        session.setEndTime(startTime.plusHours(1));
        session.setMeetingProvider(MeetingProvider.GOOGLE_MEET);
        session.setReminderSent(false);
        return session;
    }

    @Test
    @DisplayName("Should notify registered members and mark reminderSent for due sessions")
    void testSendsRemindersForDueSessionsAndMarksReminderSent() {
        Session session = buildSession(1L, 10L, "Intro to Spring", LocalDateTime.now().plusMinutes(30));

        when(sessionRepository.findByStartTimeBetweenAndReminderSentFalse(any(), any()))
                .thenReturn(List.of(session));

        scheduler.sendUpcomingSessionReminders();

        verify(notificationDispatcher).notifyRegisteredMembers(
                eq(10L), contains("Intro to Spring"), isNull());
        assertTrue(session.isReminderSent());
        verify(sessionRepository).save(session);
    }

    @Test
    @DisplayName("Should be a no-op when no sessions are due")
    void testNoOpWhenNoSessionsAreDue() {
        when(sessionRepository.findByStartTimeBetweenAndReminderSentFalse(any(), any()))
                .thenReturn(List.of());

        scheduler.sendUpcomingSessionReminders();

        verify(notificationDispatcher, never()).notifyRegisteredMembers(any(), any(), any());
        verify(sessionRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should query for sessions starting within the configured reminder lead window")
    void testQueriesUsingConfiguredLeadWindow() {
        when(sessionRepository.findByStartTimeBetweenAndReminderSentFalse(any(), any()))
                .thenReturn(List.of());

        LocalDateTime before = LocalDateTime.now();
        scheduler.sendUpcomingSessionReminders();
        LocalDateTime after = LocalDateTime.now();

        ArgumentCaptor<LocalDateTime> fromCaptor = ArgumentCaptor.forClass(LocalDateTime.class);
        ArgumentCaptor<LocalDateTime> toCaptor = ArgumentCaptor.forClass(LocalDateTime.class);
        verify(sessionRepository).findByStartTimeBetweenAndReminderSentFalse(fromCaptor.capture(), toCaptor.capture());

        LocalDateTime from = fromCaptor.getValue();
        LocalDateTime to = toCaptor.getValue();

        assertFalse(from.isBefore(before));
        assertFalse(from.isAfter(after));
        assertEquals(60, Duration.between(from, to).toMinutes());
    }

    @Test
    @DisplayName("Should process every due session independently")
    void testProcessesMultipleDueSessions() {
        Session sessionA = buildSession(1L, 10L, "Session A", LocalDateTime.now().plusMinutes(10));
        Session sessionB = buildSession(2L, 20L, "Session B", LocalDateTime.now().plusMinutes(45));

        when(sessionRepository.findByStartTimeBetweenAndReminderSentFalse(any(), any()))
                .thenReturn(List.of(sessionA, sessionB));

        scheduler.sendUpcomingSessionReminders();

        verify(notificationDispatcher).notifyRegisteredMembers(eq(10L), contains("Session A"), isNull());
        verify(notificationDispatcher).notifyRegisteredMembers(eq(20L), contains("Session B"), isNull());
        assertTrue(sessionA.isReminderSent());
        assertTrue(sessionB.isReminderSent());
        verify(sessionRepository).save(sessionA);
        verify(sessionRepository).save(sessionB);
    }

}
