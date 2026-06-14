# Live Meeting Scheduling

Tracks the implementation of the top-priority feature: schedule a live meeting
(Google Meet or any other provider) for a program session, and automatically
notify all registered members (enrolled students + the assigned teacher).

Addresses gap-analysis items **FUNC-01**, **FUNC-02**, **SEC-04**, and
**MED-FUNC-01**.

## Phase 1 — Manual Meeting Links (this implementation)

### Backend

- [x] `MeetingProvider` enum (`GOOGLE_MEET`, `ZOOM`, `MICROSOFT_TEAMS`, `OTHER`)
      on `Session` entity/DTO, plus `reminderSent` flag.
- [x] `SessionDTO` validation (`@NotBlank`, `@NotNull`, `@URL`) for title,
      meeting link (https), recording link, start/end time, provider.
- [x] `NotificationServiceImpl` — implemented `createNotification`,
      `markAsRead`, `deleteNotification` (previously stubs).
- [x] `SessionNotificationDispatcher` — shared component that notifies
      enrolled students + the program's teacher, with optional
      self-exclusion and de-duplication.
- [x] `SessionServiceImpl` — implemented `createSession`, `updateSession`,
      `deleteSession`:
  - Validates `endTime > startTime`.
  - Ownership check: TEACHER may only manage sessions for programs they
    own; ADMIN bypasses.
  - Notifies registered members on create, on reschedule/link change
    (update), and on delete (before removal).
  - Resets `reminderSent = false` whenever `startTime` changes.
- [x] RBAC: `@EnableMethodSecurity` on `SecurityConfig`;
      `@PreAuthorize("hasAnyRole('ADMIN','TEACHER')")` on session
      create/update/delete and on notification create.
- [x] `GlobalExceptionHandler` maps `AccessDeniedException` → HTTP 403.
- [x] `SessionReminderScheduler` — `@Scheduled` job that notifies members of
      sessions starting within `app.session.reminder-lead-minutes` and marks
      `reminderSent = true` so reminders don't repeat.

### Frontend

- [x] `MeetingProvider` enum + `Session.meetingProvider` /
      `Session.reminderSent` added to `types/index.ts`.
- [x] `SessionsPage`: provider select (default Google Meet), provider
      chip/icon per session, "Generate a Google Meet link ↗" helper link,
      Edit dialog (reuses `useUpdateSession`), client-side validation
      (required fields, `endTime > startTime`, URL format).
- [x] `SessionCalendarPage` (`react-big-calendar` + `date-fns`): renders all
      sessions, click an event to see details and "Join Meeting".
- [x] Route `sessions/calendar` + "Calendar" nav item for all three roles.

## Phase 2 — Automatic Google Calendar Integration (roadmap, not built)

Goal: when `meetingProvider == GOOGLE_MEET` and the teacher has connected
their Google account, automatically create a Calendar event with a generated
Meet link instead of requiring a manual link.

- [ ] Google Cloud project + OAuth2 consent screen (Calendar scope).
- [ ] Per-teacher "connect Google account" flow:
      `GET/POST /api/integrations/google/connect` + OAuth callback endpoint.
- [ ] New `GoogleCalendarCredential` entity (user id, encrypted refresh
      token, expiry) — encryption at rest required.
- [ ] `MeetingIntegrationService` abstraction:
  - Default implementation = current manual-link behavior (all providers).
  - `GoogleCalendarMeetingProvider` implementation used when
    `meetingProvider == GOOGLE_MEET` and the teacher has a stored credential:
    creates a Calendar event with `conferenceData` to get a Meet link, stores
    `externalEventId` on the `Session` for later updates/deletes.
- [ ] Use Calendar API `sendUpdates=all` so Google emails registered members
      directly (avoids standing up separate SMTP infrastructure).
- [ ] **Transactional boundary**: external Google API calls must NOT run
      inside the same DB transaction as the session create/update/delete.
      Move them to a post-commit hook —
      `@TransactionalEventListener(phase = AFTER_COMMIT)` — so a failed
      external call can't roll back a successful DB write (and vice versa).
- [ ] Update/cancel flows must also update/delete the linked Calendar event
      via `externalEventId`.
- [ ] Reminder scheduler stays DB-driven (`reminder_sent` flag); Phase 2 only
      changes how the meeting link is *created*, not how reminders fire.

## Verification

**Backend** (`cd backend && mvn test`, then `mvn spring-boot:run`):

- `POST /api/sessions` as STUDENT → 403.
- `POST /api/sessions` as TEACHER for a program they don't own → 403; for
  their own program → 201, and enrolled students + teacher (excluding the
  actor) get `UNREAD` rows in `/api/notifications/user/{id}`.
- `PUT /api/sessions/{id}` changing `startTime`/`meetingLink` → "Session
  updated" notification; changing only `description` → no new notification.
- `DELETE /api/sessions/{id}` → "Session cancelled" notification fires before
  the row is removed.
- Temporarily lower `app.session.reminder-poll-interval-ms` (e.g. `10000`)
  and create a session starting within `reminder-lead-minutes` → a
  "Reminder" notification appears and `reminder_sent` flips to `true` in the
  H2 console (does not re-fire).

**Frontend** (`npm run dev`):

- As Teacher: create a session (pick provider, paste/generate a Meet link),
  edit it (change time/link), delete it.
- As an enrolled Student: check `/dashboard/notifications` for
  create/update/cancel notifications.
- Visit `/dashboard/sessions/calendar` as each role — events render, clicking
  one opens details with a working "Join Meeting" link, and the nav item is
  visible for all roles.
