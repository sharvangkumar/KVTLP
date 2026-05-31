import React, { useState } from 'react';
import {
  Container, Box, TextField, Button, Typography, CircularProgress, Alert,
  Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions,
  Card, CardContent, CardActions, Grid, Chip,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { usePrograms, useCreateProgram, useDeleteProgram, useEnrollMutation } from '@hooks/usePrograms';
import { useAuth } from '@context/AuthContext';
import { UserRole, Program } from '@types/index';

const emptyForm = { title: '', description: '', teacherId: 0, startDate: '', endDate: '' };

const ProgramListPage: React.FC = () => {
  const { user } = useAuth();
  const { data: programs = [], isLoading, error } = usePrograms();
  const createProgram = useCreateProgram();
  const deleteProgram = useDeleteProgram();
  const enrollMutation = useEnrollMutation(user?.id ?? 0);

  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [enrollProgramId, setEnrollProgramId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);

  const isAdmin = user?.role === UserRole.ROLE_ADMIN;
  const isStudent = user?.role === UserRole.ROLE_STUDENT;

  const filtered = programs.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.description?.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async () => {
    await createProgram.mutateAsync({ ...form, teacherId: user?.id ?? 0 });
    setDialogOpen(false);
    setForm(emptyForm);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>Programs</Typography>
        {isAdmin && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            New Program
          </Button>
        )}
      </Box>

      <TextField
        fullWidth placeholder="Search programs..." value={search}
        onChange={e => setSearch(e.target.value)} sx={{ mb: 3 }}
      />

      {error && <Alert severity="error" sx={{ mb: 2 }}>Failed to load programs.</Alert>}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
      ) : filtered.length === 0 ? (
        <Card><CardContent><Typography color="text.secondary" textAlign="center">No programs found.</Typography></CardContent></Card>
      ) : (
        <Grid container spacing={3}>
          {filtered.map((p: Program) => (
            <Grid item xs={12} sm={6} md={4} key={p.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" fontWeight={600} gutterBottom>{p.title}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{p.description}</Typography>
                  <Chip label={`Start: ${new Date(p.startDate).toLocaleDateString()}`} size="small" sx={{ mr: 1 }} />
                  <Chip label={`End: ${new Date(p.endDate).toLocaleDateString()}`} size="small" />
                </CardContent>
                <CardActions>
                  {isStudent && (
                    <Button size="small" variant="contained" onClick={() => setEnrollProgramId(p.id)}>
                      Enroll
                    </Button>
                  )}
                  {isAdmin && (
                    <Button size="small" color="error" onClick={() => deleteProgram.mutate(p.id)}>
                      Delete
                    </Button>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Create Program Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Program</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField label="Title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            <TextField label="Description" multiline rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            <TextField label="Start Date" type="date" InputLabelProps={{ shrink: true }} value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} />
            <TextField label="End Date" type="date" InputLabelProps={{ shrink: true }} value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={createProgram.isPending}>
            {createProgram.isPending ? 'Creating...' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Enroll Confirm Dialog */}
      <Dialog open={!!enrollProgramId} onClose={() => setEnrollProgramId(null)}>
        <DialogTitle>Confirm Enrollment</DialogTitle>
        <DialogContent>
          <DialogContentText>Are you sure you want to enroll in this program?</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEnrollProgramId(null)}>Cancel</Button>
          <Button variant="contained" disabled={enrollMutation.isPending}
            onClick={async () => {
              if (enrollProgramId) { await enrollMutation.mutateAsync(enrollProgramId); setEnrollProgramId(null); }
            }}>
            {enrollMutation.isPending ? 'Enrolling...' : 'Enroll'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ProgramListPage;
