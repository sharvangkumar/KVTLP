import React, { useMemo, useState } from 'react';
import {
  Container, Typography, Box, CircularProgress, Alert, Dialog, DialogTitle,
  DialogContent, DialogActions, Button, Chip, Stack,
} from '@mui/material';
import { VideoCall as VideoIcon } from '@mui/icons-material';
import { Calendar, dateFnsLocalizer, Views } from 'react-big-calendar';
import format from 'date-fns/format';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import getDay from 'date-fns/getDay';
import enUS from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useAllSessions } from '@hooks/useSessions';
import { usePrograms } from '@hooks/usePrograms';
import { Session } from '@types/index';
import { providerLabels, providerIcon } from '@utils/meetingProvider';

const locales = { 'en-US': enUS };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

interface SessionEvent {
  id: number;
  title: string;
  start: Date;
  end: Date;
  resource: Session;
}

const SessionCalendarPage: React.FC = () => {
  const { data: sessions = [], isLoading, error } = useAllSessions();
  const { data: programs = [] } = usePrograms();
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  const getProgramTitle = (programId: number) =>
    programs.find(p => p.id === programId)?.title ?? `Program #${programId}`;

  const events: SessionEvent[] = useMemo(() => sessions.map((s: Session) => ({
    id: s.id,
    title: `${getProgramTitle(s.programId)}: ${s.title}`,
    start: new Date(s.startTime),
    end: new Date(s.endTime),
    resource: s,
  })), [sessions, programs]);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={700} sx={{ mb: 3 }}>Session Calendar</Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>Failed to load sessions.</Alert>}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
      ) : (
        <Box sx={{ height: '75vh', bgcolor: 'background.paper', p: 2, borderRadius: 1 }}>
          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            style={{ height: '100%' }}
            views={[Views.MONTH, Views.WEEK, Views.DAY]}
            defaultView={Views.WEEK}
            onSelectEvent={(event: SessionEvent) => setSelectedSession(event.resource)}
          />
        </Box>
      )}

      <Dialog open={!!selectedSession} onClose={() => setSelectedSession(null)} maxWidth="sm" fullWidth>
        {selectedSession && (
          <>
            <DialogTitle>{selectedSession.title}</DialogTitle>
            <DialogContent>
              <Stack spacing={1.5}>
                <Stack direction="row" spacing={1}>
                  <Chip label={getProgramTitle(selectedSession.programId)} color="primary" size="small" />
                  <Chip
                    icon={providerIcon(selectedSession.meetingProvider)}
                    label={providerLabels[selectedSession.meetingProvider]}
                    size="small"
                    variant="outlined"
                  />
                </Stack>
                {selectedSession.description && (
                  <Typography variant="body2" color="text.secondary">{selectedSession.description}</Typography>
                )}
                <Typography variant="body2">Start: {selectedSession.startTime ? new Date(selectedSession.startTime).toLocaleString() : '-'}</Typography>
                <Typography variant="body2">End: {selectedSession.endTime ? new Date(selectedSession.endTime).toLocaleString() : '-'}</Typography>
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setSelectedSession(null)}>Close</Button>
              {selectedSession.meetingLink && (
                <Button variant="contained" startIcon={<VideoIcon />} href={selectedSession.meetingLink} target="_blank">
                  Join Meeting
                </Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>
    </Container>
  );
};

export default SessionCalendarPage;
