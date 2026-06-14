import React, { useState } from 'react';
import {
  Container, Typography, Box, Button, CircularProgress, Alert,
  Card, CardContent, CardActions, Grid, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Chip, Stack, Link,
} from '@mui/material';
import {
  Add as AddIcon, VideoCall as VideoIcon, PlayCircle as RecordingIcon, Edit as EditIcon,
} from '@mui/icons-material';
import { useAllSessions, useCreateSession, useUpdateSession, useDeleteSession } from '@hooks/useSessions';
import { usePrograms } from '@hooks/usePrograms';
import { useAuth } from '@context/AuthContext';
import { UserRole, Session, MeetingProvider } from '@types/index';
import { providerLabels, providerIcon } from '@utils/meetingProvider';

const emptyForm = {
  programId: 0,
  title: '',
  description: '',
  meetingLink: '',
  recordingLink: '',
  startTime: '',
  endTime: '',
  meetingProvider: MeetingProvider.GOOGLE_MEET,
};

const toDatetimeLocal = (iso: string) => (iso ? iso.slice(0, 16) : '');

const isValidUrl = (value: string, requireHttps = false): boolean => {
  try {
    const url = new URL(value);
    return !requireHttps || url.protocol === 'https:';
  } catch {
    return false;
  }
};

const validateForm = (form: typeof emptyForm): string | null => {
  if (!form.programId) return 'Please select a program.';
  if (!form.title.trim()) return 'Title is required.';
  if (!form.meetingLink.trim()) return 'Meeting link is required.';
  if (!isValidUrl(form.meetingLink, true)) return 'Meeting link must be a valid https URL.';
  if (form.recordingLink && !isValidUrl(form.recordingLink)) return 'Recording link must be a valid URL.';
  if (!form.startTime) return 'Start time is required.';
  if (!form.endTime) return 'End time is required.';
  if (new Date(form.endTime) <= new Date(form.startTime)) return 'End time must be after start time.';
  return null;
};

const SessionsPage: React.FC = () => {
  const { user } = useAuth();
  const { data: sessions = [], isLoading, error } = useAllSessions();
  const { data: programs = [] } = usePrograms();
  const createSession = useCreateSession();
  const updateSession = useUpdateSession();
  const deleteSession = useDeleteSession();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);

  const isTeacher = user?.role === UserRole.ROLE_TEACHER;
  const isAdmin = user?.role === UserRole.ROLE_ADMIN;

  const getProgramTitle = (programId: number) =>
    programs.find(p => p.id === programId)?.title ?? `Program #${programId}`;

  const openCreateDialog = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEditDialog = (session: Session) => {
    setEditingId(session.id);
    setForm({
      programId: session.programId,
      title: session.title,
      description: session.description ?? '',
      meetingLink: session.meetingLink ?? '',
      recordingLink: session.recordingLink ?? '',
      startTime: toDatetimeLocal(session.startTime),
      endTime: toDatetimeLocal(session.endTime),
      meetingProvider: session.meetingProvider,
    });
    setFormError(null);
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingId(null);
    setForm(emptyForm);
    setFormError(null);
  };

  const handleSubmit = async () => {
    const validationError = validateForm(form);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    try {
      if (editingId) {
        await updateSession.mutateAsync({ id: editingId, data: form });
      } else {
        await createSession.mutateAsync(form);
      }
      closeDialog();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to save session.');
    }
  };

  const isSubmitting = createSession.isPending || updateSession.isPending;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>Sessions</Typography>
        {(isTeacher || isAdmin) && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={openCreateDialog}>
            New Session
          </Button>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>Failed to load sessions.</Alert>}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
      ) : sessions.length === 0 ? (
        <Card><CardContent><Typography color="text.secondary" textAlign="center">No sessions available.</Typography></CardContent></Card>
      ) : (
        <Grid container spacing={3}>
          {sessions.map((s: Session) => (
            <Grid item xs={12} sm={6} md={4} key={s.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" fontWeight={600} gutterBottom>{s.title}</Typography>
                  <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                    <Chip label={getProgramTitle(s.programId)} size="small" color="primary" />
                    <Chip icon={providerIcon(s.meetingProvider)} label={providerLabels[s.meetingProvider]} size="small" variant="outlined" />
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{s.description}</Typography>
                  <Stack spacing={0.5}>
                    <Typography variant="caption">Start: {new Date(s.startTime).toLocaleString()}</Typography>
                    <Typography variant="caption">End: {new Date(s.endTime).toLocaleString()}</Typography>
                  </Stack>
                </CardContent>
                <CardActions>
                  {s.meetingLink && (
                    <Button size="small" startIcon={<VideoIcon />} href={s.meetingLink} target="_blank">
                      Join
                    </Button>
                  )}
                  {s.recordingLink && (
                    <Button size="small" startIcon={<RecordingIcon />} href={s.recordingLink} target="_blank">
                      Recording
                    </Button>
                  )}
                  {(isTeacher || isAdmin) && (
                    <>
                      <Button size="small" startIcon={<EditIcon />} onClick={() => openEditDialog(s)} sx={{ ml: 'auto' }}>
                        Edit
                      </Button>
                      <Button size="small" color="error" onClick={() => deleteSession.mutate(s.id)}>
                        Delete
                      </Button>
                    </>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={dialogOpen} onClose={closeDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{editingId ? 'Edit Session' : 'Create New Session'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField
              select label="Program" value={form.programId} SelectProps={{ native: true }}
              onChange={e => setForm(f => ({ ...f, programId: Number(e.target.value) }))}
            >
              <option value={0}>Select a program</option>
              {programs.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
            </TextField>
            <TextField label="Title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            <TextField label="Description" multiline rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            <TextField
              select label="Meeting Provider" value={form.meetingProvider} SelectProps={{ native: true }}
              onChange={e => setForm(f => ({ ...f, meetingProvider: e.target.value as MeetingProvider }))}
            >
              {Object.values(MeetingProvider).map(p => <option key={p} value={p}>{providerLabels[p]}</option>)}
            </TextField>
            <Box>
              <TextField fullWidth label="Meeting Link" value={form.meetingLink} onChange={e => setForm(f => ({ ...f, meetingLink: e.target.value }))} />
              <Link href="https://meet.google.com/new" target="_blank" rel="noopener noreferrer" variant="caption">
                Generate a Google Meet link ↗
              </Link>
            </Box>
            <TextField label="Recording Link" value={form.recordingLink} onChange={e => setForm(f => ({ ...f, recordingLink: e.target.value }))} />
            <TextField label="Start Time" type="datetime-local" InputLabelProps={{ shrink: true }} value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} />
            <TextField label="End Time" type="datetime-local" InputLabelProps={{ shrink: true }} value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : editingId ? 'Save Changes' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default SessionsPage;
