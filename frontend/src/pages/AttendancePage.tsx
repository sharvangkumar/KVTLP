import React, { useState } from 'react';
import {
  Container, Typography, Box, CircularProgress, Alert,
  Table, TableHead, TableRow, TableCell, TableBody, TableContainer,
  Paper, Button, Chip, MenuItem, Select, FormControl, InputLabel, Dialog,
  DialogTitle, DialogContent, DialogActions, TextField,
} from '@mui/material';
import { useAttendanceByStudent, useAttendanceBySession, useMarkAttendance } from '@hooks/useAttendance';
import { useAllSessions } from '@hooks/useSessions';
import { useAuth } from '@context/AuthContext';
import { UserRole } from '@types/index';

const statusColor = (status: string) =>
  status === 'PRESENT' ? 'success' : status === 'ABSENT' ? 'error' : 'warning';

const AttendancePage: React.FC = () => {
  const { user } = useAuth();
  const isStudent = user?.role === UserRole.ROLE_STUDENT;
  const isTeacher = user?.role === UserRole.ROLE_TEACHER || user?.role === UserRole.ROLE_ADMIN;

  const { data: myAttendance = [], isLoading: loadingMine, error: errorMine } =
    useAttendanceByStudent(isStudent ? (user?.id ?? 0) : 0);

  const { data: sessions = [] } = useAllSessions();

  const [selectedSession, setSelectedSession] = useState<number>(0);
  const { data: sessionAttendance = [], isLoading: loadingSession } =
    useAttendanceBySession(isTeacher ? selectedSession : 0);

  const markAttendance = useMarkAttendance();
  const [markDialog, setMarkDialog] = useState(false);
  const [markForm, setMarkForm] = useState({ studentId: '', sessionId: selectedSession, status: 'PRESENT' });

  const getSessionTitle = (id: number) => sessions.find(s => s.id === id)?.title ?? `Session #${id}`;

  const handleMark = async () => {
    await markAttendance.mutateAsync({
      studentId: Number(markForm.studentId),
      sessionId: markForm.sessionId,
      status: markForm.status,
    });
    setMarkDialog(false);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>Attendance</Typography>

      {isStudent && (
        <>
          {errorMine && <Alert severity="error" sx={{ mb: 2 }}>Failed to load attendance.</Alert>}
          {loadingMine ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
          ) : myAttendance.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <Typography color="text.secondary">No attendance records found.</Typography>
            </Paper>
          ) : (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                    <TableCell>Session</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {myAttendance.map(a => (
                    <TableRow key={a.id}>
                      <TableCell>{getSessionTitle(a.sessionId)}</TableCell>
                      <TableCell><Chip label={a.status} color={statusColor(a.status) as any} size="small" /></TableCell>
                      <TableCell>{a.createdAt ? new Date(a.createdAt).toLocaleDateString() : '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </>
      )}

      {isTeacher && (
        <>
          <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center' }}>
            <FormControl sx={{ minWidth: 250 }}>
              <InputLabel>Select Session</InputLabel>
              <Select value={selectedSession} label="Select Session" onChange={e => setSelectedSession(Number(e.target.value))}>
                <MenuItem value={0}>-- Select --</MenuItem>
                {sessions.map(s => <MenuItem key={s.id} value={s.id}>{s.title}</MenuItem>)}
              </Select>
            </FormControl>
            <Button variant="contained" onClick={() => { setMarkForm(f => ({ ...f, sessionId: selectedSession })); setMarkDialog(true); }}>
              Mark Attendance
            </Button>
          </Box>

          {loadingSession ? (
            <CircularProgress />
          ) : selectedSession > 0 && sessionAttendance.length === 0 ? (
            <Paper sx={{ p: 3, textAlign: 'center' }}>
              <Typography color="text.secondary">No attendance records for this session.</Typography>
            </Paper>
          ) : (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                    <TableCell>Student ID</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sessionAttendance.map(a => (
                    <TableRow key={a.id}>
                      <TableCell>{a.studentId}</TableCell>
                      <TableCell><Chip label={a.status} color={statusColor(a.status) as any} size="small" /></TableCell>
                      <TableCell>{a.createdAt ? new Date(a.createdAt).toLocaleDateString() : '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </>
      )}

      <Dialog open={markDialog} onClose={() => setMarkDialog(false)}>
        <DialogTitle>Mark Attendance</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label="Student ID" type="number" value={markForm.studentId}
              onChange={e => setMarkForm(f => ({ ...f, studentId: e.target.value }))}
            />
            <FormControl>
              <InputLabel>Status</InputLabel>
              <Select value={markForm.status} label="Status" onChange={e => setMarkForm(f => ({ ...f, status: e.target.value }))}>
                <MenuItem value="PRESENT">Present</MenuItem>
                <MenuItem value="ABSENT">Absent</MenuItem>
                <MenuItem value="LATE">Late</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMarkDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleMark} disabled={markAttendance.isPending}>
            {markAttendance.isPending ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AttendancePage;
