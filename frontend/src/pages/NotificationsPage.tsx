import React from 'react';
import {
  Container, Typography, Box, CircularProgress, Alert,
  List, ListItem, ListItemText, ListItemSecondaryAction, IconButton,
  Paper, Chip, Divider, Button,
} from '@mui/material';
import { Delete as DeleteIcon, DoneAll as ReadIcon } from '@mui/icons-material';
import { useNotifications, useMarkAsRead, useDeleteNotification } from '@hooks/useNotifications';
import { useAuth } from '@context/AuthContext';
import { Notification } from '@types/index';

const NotificationsPage: React.FC = () => {
  const { user } = useAuth();
  const userId = user?.id ?? 0;
  const { data: notifications = [], isLoading, error } = useNotifications(userId);
  const markRead = useMarkAsRead();
  const deleteNotif = useDeleteNotification();

  const unread = notifications.filter(n => n.status === 'UNREAD');
  const read = notifications.filter(n => n.status !== 'UNREAD');

  const markAllRead = () => unread.forEach(n => markRead.mutate(n.id));

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>Notifications</Typography>
        {unread.length > 0 && (
          <Button startIcon={<ReadIcon />} onClick={markAllRead}>Mark all as read</Button>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>Failed to load notifications.</Alert>}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
      ) : notifications.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">No notifications.</Typography>
        </Paper>
      ) : (
        <Paper>
          {unread.length > 0 && (
            <>
              <Box sx={{ px: 2, py: 1, backgroundColor: '#e3f2fd' }}>
                <Typography variant="subtitle2" fontWeight={700}>Unread ({unread.length})</Typography>
              </Box>
              <List disablePadding>
                {unread.map((n: Notification) => (
                  <React.Fragment key={n.id}>
                    <ListItem sx={{ backgroundColor: '#f8f9ff' }}>
                      <ListItemText
                        primary={n.message}
                        secondary={n.createdAt ? new Date(n.createdAt).toLocaleString() : ''}
                      />
                      <ListItemSecondaryAction>
                        <Chip label="New" color="primary" size="small" sx={{ mr: 1 }} />
                        <IconButton size="small" onClick={() => markRead.mutate(n.id)} title="Mark as read">
                          <ReadIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => deleteNotif.mutate(n.id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                    <Divider />
                  </React.Fragment>
                ))}
              </List>
            </>
          )}
          {read.length > 0 && (
            <>
              <Box sx={{ px: 2, py: 1, backgroundColor: '#f5f5f5' }}>
                <Typography variant="subtitle2" fontWeight={700} color="text.secondary">Read</Typography>
              </Box>
              <List disablePadding>
                {read.map((n: Notification) => (
                  <React.Fragment key={n.id}>
                    <ListItem>
                      <ListItemText
                        primary={<Typography color="text.secondary">{n.message}</Typography>}
                        secondary={n.createdAt ? new Date(n.createdAt).toLocaleString() : ''}
                      />
                      <ListItemSecondaryAction>
                        <IconButton size="small" color="error" onClick={() => deleteNotif.mutate(n.id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                    <Divider />
                  </React.Fragment>
                ))}
              </List>
            </>
          )}
        </Paper>
      )}
    </Container>
  );
};

export default NotificationsPage;
