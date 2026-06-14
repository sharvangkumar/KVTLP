package com.kvtlp.backend.session.scheduler;

import com.kvtlp.backend.session.entity.Session;
import com.kvtlp.backend.session.repository.SessionRepository;
import com.kvtlp.backend.session.service.SessionNotificationDispatcher;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class SessionReminderScheduler {

    private final SessionRepository sessionRepository;
    private final SessionNotificationDispatcher notificationDispatcher;
    private final long reminderLeadMinutes;

    public SessionReminderScheduler(SessionRepository sessionRepository,
                                     SessionNotificationDispatcher notificationDispatcher,
                                     @Value("${app.session.reminder-lead-minutes:60}") long reminderLeadMinutes) {
        this.sessionRepository = sessionRepository;
        this.notificationDispatcher = notificationDispatcher;
        this.reminderLeadMinutes = reminderLeadMinutes;
    }

    @Scheduled(fixedRateString = "${app.session.reminder-poll-interval-ms:300000}")
    @Transactional
    public void sendUpcomingSessionReminders() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime windowEnd = now.plusMinutes(reminderLeadMinutes);

        List<Session> dueSessions = sessionRepository.findByStartTimeBetweenAndReminderSentFalse(now, windowEnd);

        for (Session session : dueSessions) {
            notificationDispatcher.notifyRegisteredMembers(
                    session.getProgramId(),
                    "Reminder: \"" + session.getTitle() + "\" starts soon at " + session.getStartTime(),
                    null);

            session.setReminderSent(true);
            sessionRepository.save(session);
        }
    }

}
