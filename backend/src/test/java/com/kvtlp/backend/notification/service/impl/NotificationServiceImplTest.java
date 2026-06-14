package com.kvtlp.backend.notification.service.impl;

import com.kvtlp.backend.common.exception.ResourceNotFoundException;
import com.kvtlp.backend.notification.dto.NotificationDTO;
import com.kvtlp.backend.notification.entity.Notification;
import com.kvtlp.backend.notification.repository.NotificationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("NotificationServiceImpl Tests")
public class NotificationServiceImplTest {

    @Mock
    private NotificationRepository notificationRepository;

    @InjectMocks
    private NotificationServiceImpl notificationService;

    private Notification existingNotification;

    @BeforeEach
    void setUp() {
        existingNotification = new Notification();
        existingNotification.setId(1L);
        existingNotification.setUserId(5L);
        existingNotification.setMessage("Existing notification");
        existingNotification.setStatus("UNREAD");
    }

    @Test
    @DisplayName("Should create notification and default status to UNREAD when status is blank")
    void testCreateNotificationDefaultsStatusToUnread() {
        NotificationDTO input = new NotificationDTO(null, 5L, "New live session scheduled", null, null, null);

        Notification saved = new Notification();
        saved.setId(10L);
        saved.setUserId(5L);
        saved.setMessage("New live session scheduled");
        saved.setStatus("UNREAD");

        when(notificationRepository.save(any(Notification.class))).thenReturn(saved);

        NotificationDTO result = notificationService.createNotification(input);

        assertNotNull(result);
        assertEquals(10L, result.getId());
        assertEquals(5L, result.getUserId());
        assertEquals("New live session scheduled", result.getMessage());
        assertEquals("UNREAD", result.getStatus());

        ArgumentCaptor<Notification> captor = ArgumentCaptor.forClass(Notification.class);
        verify(notificationRepository, times(1)).save(captor.capture());
        assertEquals("UNREAD", captor.getValue().getStatus());
        assertEquals(5L, captor.getValue().getUserId());
        assertEquals("New live session scheduled", captor.getValue().getMessage());
    }

    @Test
    @DisplayName("Should mark an existing notification as read")
    void testMarkAsRead() {
        when(notificationRepository.findById(1L)).thenReturn(Optional.of(existingNotification));

        notificationService.markAsRead(1L);

        assertEquals("READ", existingNotification.getStatus());
        verify(notificationRepository, times(1)).save(existingNotification);
    }

    @Test
    @DisplayName("Should throw exception when marking a non-existent notification as read")
    void testMarkAsReadNotFound() {
        when(notificationRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> notificationService.markAsRead(99L));

        verify(notificationRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should delete an existing notification")
    void testDeleteNotification() {
        when(notificationRepository.findById(1L)).thenReturn(Optional.of(existingNotification));

        notificationService.deleteNotification(1L);

        verify(notificationRepository, times(1)).delete(existingNotification);
    }

    @Test
    @DisplayName("Should throw exception when deleting a non-existent notification")
    void testDeleteNotificationNotFound() {
        when(notificationRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> notificationService.deleteNotification(99L));

        verify(notificationRepository, never()).delete(any());
    }

}
