import React, { useState } from 'react';
import {
  Container, Typography, Box, Button, CircularProgress, Alert,
  Card, CardContent, CardActions, Grid, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Chip, Stack,
} from '@mui/material';
import { Add as AddIcon, VideoCall as VideoIcon, PlayCircle as RecordingIcon } from '@mui/icons-material';
import { useAllSessions, useCreateSession, useDeleteSession } from '@hooks/useSessions';
import { usePrograms } from '@hooks/usePrograms';
import { useAuth } from '@context/AuthContext';
import { UserRole, Session } from '@types/index';

const emptyForm = { programId: 0, title: '', description: '', meetingLink: '', recordingLink: '', startTime: '', endTime: '' };

const SessionsPage: React.FC = () => {
  const { user } = useAuth();
  const { data: sessions = [], isLoading, error } = useAllSessions();
  const { data: programs = [] } = usePrograms();
  const createSession = useCreateSession();
  const deleteSession = useDeleteSession();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const isTeacher = user?.role === UserRole.ROLE_TEACHER;
  const isAdmin = user?.role === UserRole.ROLE_ADMIN;

  const getProgramTitle = (programId: number) =>
    programs.find(p => p.id === programId)?.title ?? `Program #${programId}`;

  const handleCreate = async () => {
    await createSession.mutateAsync(form);
    setDialogOpen(false);
    setForm(emptyForm);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>Sessions</Typography>
        {(isTeacher || isAdmin) && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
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
                  <Chip label={getProgramTitle(s.programId)} size="small" color="primary" sx={{ mb: 1 }} />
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
                    <Button size="small" color="error" onClick={() => deleteSession.mutate(s.id)} sx={{ ml: 'auto' }}>
                      Delete
                    </Button>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Session</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              select label="Program" value={form.programId} SelectProps={{ native: true }}
              onChange={e => setForm(f => ({ ...f, programId: Number(e.target.value) }))}
            >
              <option value={0}>Select a program</option>
              {programs.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
            </TextField>
            <TextField label="Title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            <TextField label="Description" multiline rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            <TextField label="Meeting Link" value={form.meetingLink} onChange={e => setForm(f => ({ ...f, meetingLink: e.target.value }))} />
            <TextField label="Recording Link" value={form.recordingLink} onChange={e => setForm(f => ({ ...f, recordingLink: e.target.value }))} />
            <TextField label="Start Time" type="datetime-local" InputLabelProps={{ shrink: true }} value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} />
            <TextField label="End Time" type="datetime-local" InputLabelProps={{ shrink: true }} value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={createSession.isPending}>
            {createSession.isPending ? 'Creating...' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default SessionsPage;
