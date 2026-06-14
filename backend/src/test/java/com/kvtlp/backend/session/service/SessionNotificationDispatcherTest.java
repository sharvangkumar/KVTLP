package com.kvtlp.backend.session.service;

import com.kvtlp.backend.enrollment.dto.EnrollmentDTO;
import com.kvtlp.backend.enrollment.service.EnrollmentService;
import com.kvtlp.backend.notification.dto.NotificationDTO;
import com.kvtlp.backend.notification.service.NotificationService;
import com.kvtlp.backend.program.dto.ProgramDTO;
import com.kvtlp.backend.program.service.ProgramService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("SessionNotificationDispatcher Tests")
public class SessionNotificationDispatcherTest {

    @Mock
    private EnrollmentService enrollmentService;

    @Mock
    private ProgramService programService;

    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private SessionNotificationDispatcher dispatcher;

    @Test
    @DisplayName("Should notify enrolled students and the assigned teacher")
    void testNotifiesEnrolledStudentsAndTeacher() {
        ProgramDTO program = new ProgramDTO();
        program.setId(1L);
        program.setTeacherId(100L);
        when(programService.getProgramById(1L)).thenReturn(program);

        EnrollmentDTO e1 = new EnrollmentDTO(null, 10L, 1L, null, null, null);
        EnrollmentDTO e2 = new EnrollmentDTO(null, 20L, 1L, null, null, null);
        when(enrollmentService.getEnrollmentsByProgramId(1L)).thenReturn(List.of(e1, e2));

        dispatcher.notifyRegisteredMembers(1L, "New live session scheduled", null);

        ArgumentCaptor<NotificationDTO> captor = ArgumentCaptor.forClass(NotificationDTO.class);
        verify(notificationService, times(3)).createNotification(captor.capture());

        List<Long> notifiedUserIds = captor.getAllValues().stream().map(NotificationDTO::getUserId).toList();
        assertTrue(notifiedUserIds.containsAll(List.of(10L, 20L, 100L)));
        captor.getAllValues().forEach(dto -> {
            assertEquals("New live session scheduled", dto.getMessage());
            assertEquals("UNREAD", dto.getStatus());
        });
    }

    @Test
    @DisplayName("Should exclude the given user ID from notifications")
    void testExcludesGivenUser() {
        ProgramDTO program = new ProgramDTO();
        program.setId(1L);
        program.setTeacherId(100L);
        when(programService.getProgramById(1L)).thenReturn(program);

        EnrollmentDTO e1 = new EnrollmentDTO(null, 10L, 1L, null, null, null);
        when(enrollmentService.getEnrollmentsByProgramId(1L)).thenReturn(List.of(e1));

        dispatcher.notifyRegisteredMembers(1L, "Session updated", 100L);

        ArgumentCaptor<NotificationDTO> captor = ArgumentCaptor.forClass(NotificationDTO.class);
        verify(notificationService, times(1)).createNotification(captor.capture());
        assertEquals(10L, captor.getValue().getUserId());
    }

    @Test
    @DisplayName("Should not notify anyone when excludeUserId is null and there are no recipients other than self")
    void testNotifiesEveryoneWhenExcludeUserIdIsNull() {
        ProgramDTO program = new ProgramDTO();
        program.setId(1L);
        program.setTeacherId(100L);
        when(programService.getProgramById(1L)).thenReturn(program);
        when(enrollmentService.getEnrollmentsByProgramId(1L)).thenReturn(List.of());

        dispatcher.notifyRegisteredMembers(1L, "Reminder: session starts soon", null);

        ArgumentCaptor<NotificationDTO> captor = ArgumentCaptor.forClass(NotificationDTO.class);
        verify(notificationService, times(1)).createNotification(captor.capture());
        assertEquals(100L, captor.getValue().getUserId());
    }

    @Test
    @DisplayName("Should deduplicate recipients when a student is also the assigned teacher")
    void testDeduplicatesRecipients() {
        ProgramDTO program = new ProgramDTO();
        program.setId(1L);
        program.setTeacherId(10L);
        when(programService.getProgramById(1L)).thenReturn(program);

        EnrollmentDTO e1 = new EnrollmentDTO(null, 10L, 1L, null, null, null);
        when(enrollmentService.getEnrollmentsByProgramId(1L)).thenReturn(List.of(e1));

        dispatcher.notifyRegisteredMembers(1L, "Session cancelled", null);

        verify(notificationService, times(1)).createNotification(any());
    }

}
