import React from 'react';
import {
  Container, Typography, Grid, Card, CardContent, Box, CircularProgress, Divider,
  Table, TableHead, TableRow, TableCell, TableBody, TableContainer, Paper, Chip,
} from '@mui/material';
import {
  People as PeopleIcon, Book as BookIcon,
  Assignment as AssignmentIcon, EventNote as SessionIcon,
} from '@mui/icons-material';
import { useAllUsers } from '@hooks/useUsers';
import { usePrograms } from '@hooks/usePrograms';
import { useAllSessions } from '@hooks/useSessions';
import { useAllQuizzes } from '@hooks/useQuizzes';
import { UserRole } from '@types/index';

const StatCard: React.FC<{ title: string; value: number; icon: React.ReactNode; color: string }> = ({ title, value, icon, color }) => (
  <Card>
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="h3" fontWeight={700}>{value}</Typography>
          <Typography variant="body2" color="text.secondary">{title}</Typography>
        </Box>
        <Box sx={{ color, fontSize: 48 }}>{icon}</Box>
      </Box>
    </CardContent>
  </Card>
);

const ReportsPage: React.FC = () => {
  const { data: users = [], isLoading: loadUsers } = useAllUsers();
  const { data: programs = [], isLoading: loadPrograms } = usePrograms();
  const { data: sessions = [], isLoading: loadSessions } = useAllSessions();
  const { data: quizzes = [], isLoading: loadQuizzes } = useAllQuizzes();

  const isLoading = loadUsers || loadPrograms || loadSessions || loadQuizzes;

  const students = users.filter(u => u.role === UserRole.ROLE_STUDENT);
  const teachers = users.filter(u => u.role === UserRole.ROLE_TEACHER);
  const admins = users.filter(u => u.role === UserRole.ROLE_ADMIN);

  if (isLoading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
  );

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>Reports & Analytics</Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Users" value={users.length} icon={<PeopleIcon fontSize="inherit" />} color="#1976d2" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Programs" value={programs.length} icon={<BookIcon fontSize="inherit" />} color="#388e3c" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Sessions" value={sessions.length} icon={<SessionIcon fontSize="inherit" />} color="#f57c00" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Quizzes" value={quizzes.length} icon={<AssignmentIcon fontSize="inherit" />} color="#7b1fa2" />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>User Breakdown</Typography>
              <Divider sx={{ mb: 2 }} />
              {[
                { label: 'Students', count: students.length, color: 'info' },
                { label: 'Teachers', count: teachers.length, color: 'warning' },
                { label: 'Admins', count: admins.length, color: 'error' },
              ].map(row => (
                <Box key={row.label} sx={{ display: 'flex', justifyContent: 'space-between', py: 1 }}>
                  <Typography>{row.label}</Typography>
                  <Chip label={row.count} color={row.color as any} size="small" />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>Programs List</Typography>
              <Divider sx={{ mb: 2 }} />
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Title</TableCell>
                      <TableCell>Start</TableCell>
                      <TableCell>End</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {programs.slice(0, 5).map(p => (
                      <TableRow key={p.id}>
                        <TableCell>{p.title}</TableCell>
                        <TableCell>{new Date(p.startDate).toLocaleDateString()}</TableCell>
                        <TableCell>{new Date(p.endDate).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>All Users</Typography>
              <Divider sx={{ mb: 2 }} />
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                      <TableCell>ID</TableCell>
                      <TableCell>Username</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Role</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.map(u => (
                      <TableRow key={u.id}>
                        <TableCell>{u.id}</TableCell>
                        <TableCell>{u.username}</TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>
                          <Chip label={u.role.replace('ROLE_', '')} size="small"
                            color={u.role === 'ROLE_ADMIN' ? 'error' : u.role === 'ROLE_TEACHER' ? 'warning' : 'info'} />
                        </TableCell>
                        <TableCell>
                          <Chip label={u.active ? 'Active' : 'Inactive'} size="small" color={u.active ? 'success' : 'default'} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default ReportsPage;
