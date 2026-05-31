package com.kvtlp.backend.notification.service;

import com.kvtlp.backend.notification.dto.NotificationDTO;

import java.util.List;

public interface NotificationService {

    NotificationDTO getNotificationById(Long id);

    List<NotificationDTO> getNotificationsByUserId(Long userId);

    List<NotificationDTO> getUnreadNotifications(Long userId);

    NotificationDTO createNotification(NotificationDTO notificationDTO);

    void markAsRead(Long id);

    void deleteNotification(Long id);

}
