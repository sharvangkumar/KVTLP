import React from 'react';
import { Container, Box, Typography, Card, CardContent, Grid, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@context/AuthContext';
import { UserRole } from '@types/index';
import {
  Book as BookIcon,
  People as PeopleIcon,
  Assignment as AssignmentIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';

const DashboardHomePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const quickLinks =
    user?.role === UserRole.ROLE_STUDENT
      ? [
          {
            title: 'Browse Programs',
            description: 'Explore and enroll in available programs',
            icon: <BookIcon sx={{ fontSize: 40 }} />,
            action: () => navigate('/dashboard/programs'),
          },
          {
            title: 'My Enrollments',
            description: 'View your enrolled programs',
            icon: <AssignmentIcon sx={{ fontSize: 40 }} />,
            action: () => navigate('/dashboard/enrollments'),
          },
        ]
      : user?.role === UserRole.ROLE_TEACHER
        ? [
            {
              title: 'Programs',
              description: 'Manage your programs',
              icon: <BookIcon sx={{ fontSize: 40 }} />,
              action: () => navigate('/dashboard/programs'),
            },
            {
              title: 'Sessions',
              description: 'Create and manage sessions',
              icon: <AssignmentIcon sx={{ fontSize: 40 }} />,
              action: () => navigate('/dashboard/sessions'),
            },
            {
              title: 'Students',
              description: 'View your students',
              icon: <PeopleIcon sx={{ fontSize: 40 }} />,
              action: () => navigate('/dashboard/students'),
            },
          ]
        : [
            {
              title: 'Programs',
              description: 'Manage all programs',
              icon: <BookIcon sx={{ fontSize: 40 }} />,
              action: () => navigate('/dashboard/programs'),
            },
            {
              title: 'Users',
              description: 'Manage users and roles',
              icon: <PeopleIcon sx={{ fontSize: 40 }} />,
              action: () => navigate('/dashboard/users'),
            },
            {
              title: 'Reports',
              description: 'View system reports',
              icon: <AssignmentIcon sx={{ fontSize: 40 }} />,
              action: () => navigate('/dashboard/reports'),
            },
          ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Welcome Section */}
      <Box sx={{ mb: 6 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
          Welcome, {user?.username}!
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          You are logged in as a <strong>{user?.role.replace('ROLE_', '').toLowerCase()}</strong>
        </Typography>
      </Box>

      {/* Quick Links */}
      <Box sx={{ mb: 6 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
          Quick Access
        </Typography>
        <Grid container spacing={3}>
          {quickLinks.map((link) => (
            <Grid item xs={12} sm={6} md={4} key={link.title}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    boxShadow: '0 8px 16px rgba(0,0,0,0.15)',
                    transform: 'translateY(-4px)',
                  },
                }}
                onClick={link.action}
              >
                <CardContent sx={{ flexGrow: 1, textAlign: 'center' }}>
                  <Box sx={{ color: 'primary.main', mb: 2 }}>
                    {link.icon}
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                    {link.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {link.description}
                  </Typography>
                  <Button
                    variant="contained"
                    size="small"
                    sx={{ mt: 2 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      link.action();
                    }}
                  >
                    Go →
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Info Section */}
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            📌 Getting Started
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.8, color: 'text.secondary' }}>
            Use the navigation menu on the left to access different sections of the platform. Start
            by exploring programs or managing your resources based on your role. If you have any
            questions, please contact the administrator.
          </Typography>
        </CardContent>
      </Card>
    </Container>
  );
};

export default DashboardHomePage;
