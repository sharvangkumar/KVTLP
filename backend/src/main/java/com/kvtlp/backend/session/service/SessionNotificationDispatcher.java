package com.kvtlp.backend.session.service;

import com.kvtlp.backend.enrollment.dto.EnrollmentDTO;
import com.kvtlp.backend.enrollment.service.EnrollmentService;
import com.kvtlp.backend.notification.dto.NotificationDTO;
import com.kvtlp.backend.notification.service.NotificationService;
import com.kvtlp.backend.program.dto.ProgramDTO;
import com.kvtlp.backend.program.service.ProgramService;
import org.springframework.stereotype.Component;

import java.util.LinkedHashSet;
import java.util.Set;

@Component
public class SessionNotificationDispatcher {

    private final EnrollmentService enrollmentService;
    private final ProgramService programService;
    private final NotificationService notificationService;

    public SessionNotificationDispatcher(EnrollmentService enrollmentService,
                                           ProgramService programService,
                                           NotificationService notificationService) {
        this.enrollmentService = enrollmentService;
        this.programService = programService;
        this.notificationService = notificationService;
    }

    public void notifyRegisteredMembers(Long programId, String message, Long excludeUserId) {
        Set<Long> recipientIds = new LinkedHashSet<>();

        for (EnrollmentDTO enrollment : enrollmentService.getEnrollmentsByProgramId(programId)) {
            recipientIds.add(enrollment.getStudentId());
        }

        ProgramDTO program = programService.getProgramById(programId);
        recipientIds.add(program.getTeacherId());

        if (excludeUserId != null) {
            recipientIds.remove(excludeUserId);
        }

        for (Long recipientId : recipientIds) {
            notificationService.createNotification(new NotificationDTO(null, recipientId, message, "UNREAD", null, null));
        }
    }

}
