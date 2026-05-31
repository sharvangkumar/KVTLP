import React, { useState } from 'react';
import {
  Container, Typography, Box, CircularProgress, Alert,
  Table, TableHead, TableRow, TableCell, TableBody, TableContainer,
  Paper, Button, Chip, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Select, MenuItem, FormControl, InputLabel,
} from '@mui/material';
import { useAllUsers, useUpdateUser, useDeleteUser } from '@hooks/useUsers';
import { User, UserRole } from '@types/index';

const roleColor = (role: string) =>
  role === 'ROLE_ADMIN' ? 'error' : role === 'ROLE_TEACHER' ? 'warning' : 'info';

const UsersPage: React.FC = () => {
  const { data: users = [], isLoading, error } = useAllUsers();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  const [editUser, setEditUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({ username: '', email: '', role: UserRole.ROLE_STUDENT, active: true });

  const openEdit = (u: User) => {
    setEditUser(u);
    setEditForm({ username: u.username, email: u.email, role: u.role, active: u.active });
  };

  const handleUpdate = async () => {
    if (!editUser) return;
    await updateUser.mutateAsync({ id: editUser.id, data: editForm });
    setEditUser(null);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>User Management</Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>Failed to load users.</Alert>}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                <TableCell>ID</TableCell>
                <TableCell>Username</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((u: User) => (
                <TableRow key={u.id}>
                  <TableCell>{u.id}</TableCell>
                  <TableCell>{u.username}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    <Chip label={u.role.replace('ROLE_', '')} color={roleColor(u.role) as any} size="small" />
                  </TableCell>
                  <TableCell>
                    <Chip label={u.active ? 'Active' : 'Inactive'} color={u.active ? 'success' : 'default'} size="small" />
                  </TableCell>
                  <TableCell align="center">
                    <Button size="small" onClick={() => openEdit(u)} sx={{ mr: 1 }}>Edit</Button>
                    <Button size="small" color="error" onClick={() => deleteUser.mutate(u.id)} disabled={deleteUser.isPending}>
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={!!editUser} onClose={() => setEditUser(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit User</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField label="Username" value={editForm.username} onChange={e => setEditForm(f => ({ ...f, username: e.target.value }))} />
            <TextField label="Email" value={editForm.email} onChange={e => setEditForm(f => ({ ...f, email: e.target.value }))} />
            <FormControl>
              <InputLabel>Role</InputLabel>
              <Select value={editForm.role} label="Role" onChange={e => setEditForm(f => ({ ...f, role: e.target.value as UserRole }))}>
                <MenuItem value={UserRole.ROLE_STUDENT}>Student</MenuItem>
                <MenuItem value={UserRole.ROLE_TEACHER}>Teacher</MenuItem>
                <MenuItem value={UserRole.ROLE_ADMIN}>Admin</MenuItem>
              </Select>
            </FormControl>
            <FormControl>
              <InputLabel>Status</InputLabel>
              <Select value={editForm.active ? 'active' : 'inactive'} label="Status" onChange={e => setEditForm(f => ({ ...f, active: e.target.value === 'active' }))}>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="inactive">Inactive</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditUser(null)}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdate} disabled={updateUser.isPending}>
            {updateUser.isPending ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default UsersPage;
