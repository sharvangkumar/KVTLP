import React from 'react';
import {
  Container, Typography, Box, CircularProgress, Alert,
  Table, TableHead, TableRow, TableCell, TableBody, TableContainer,
  Paper, Button, Chip,
} from '@mui/material';
import { useEnrollmentsByStudent, useRemoveEnrollment } from '@hooks/useEnrollments';
import { usePrograms } from '@hooks/usePrograms';
import { useAuth } from '@context/AuthContext';

const EnrollmentsPage: React.FC = () => {
  const { user } = useAuth();
  const studentId = user?.id ?? 0;
  const { data: enrollments = [], isLoading, error } = useEnrollmentsByStudent(studentId);
  const { data: programs = [] } = usePrograms();
  const remove = useRemoveEnrollment();

  const getProgramTitle = (programId: number) =>
    programs.find(p => p.id === programId)?.title ?? `Program #${programId}`;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>My Enrollments</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>Failed to load enrollments.</Alert>}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
      ) : enrollments.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">You are not enrolled in any programs yet.</Typography>
        </Paper>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                <TableCell fontWeight={700}>Program</TableCell>
                <TableCell fontWeight={700}>Enrolled On</TableCell>
                <TableCell fontWeight={700}>Status</TableCell>
                <TableCell align="center" fontWeight={700}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {enrollments.map(e => (
                <TableRow key={e.id}>
                  <TableCell>{getProgramTitle(e.programId)}</TableCell>
                  <TableCell>{new Date(e.enrollmentDate).toLocaleDateString()}</TableCell>
                  <TableCell><Chip label="Active" color="success" size="small" /></TableCell>
                  <TableCell align="center">
                    <Button size="small" color="error" onClick={() => remove.mutate(e.id)} disabled={remove.isPending}>
                      Unenroll
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Container>
  );
};

export default EnrollmentsPage;
