import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Box, Typography, Button, Card } from '@mui/material';
import { LockIcon } from '@mui/icons-material';

const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f5f5f5',
      }}
    >
      <Container maxWidth="sm">
        <Card sx={{ padding: 4, textAlign: 'center' }}>
          <Box sx={{ marginBottom: 2 }}>
            <Typography variant="h1" component="div" sx={{ fontSize: 60 }}>
              🔒
            </Typography>
          </Box>
          <Typography variant="h2" component="h1" gutterBottom>
            Access Denied
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', marginBottom: 3 }}>
            You don't have permission to access this resource. Please contact your administrator
            if you believe this is an error.
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/dashboard')}
            size="large"
          >
            Go to Dashboard
          </Button>
        </Card>
      </Container>
    </Box>
  );
};

export default UnauthorizedPage;
