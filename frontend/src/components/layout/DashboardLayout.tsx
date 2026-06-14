import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Drawer,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Box,
  Typography,
  Avatar,
  Menu,
  MenuItem,
  IconButton,
  useMediaQuery,
  useTheme,
  Divider,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Book as BookIcon,
  People as PeopleIcon,
  Assignment as AssignmentIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  Menu as MenuIcon,
  EventNote as SessionIcon,
  CalendarMonth as CalendarIcon,
  HowToReg as AttendanceIcon,
  Quiz as QuizIcon,
  Notifications as NotifIcon,
  Assessment as ReportIcon,
} from '@mui/icons-material';
import { useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '@context/AuthContext';
import { UserRole } from '@types/index';

const DRAWER_WIDTH = 240;

const DashboardLayout: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  // Navigation items based on user role
  const getNavItems = () => {
    const commonItems = [
      { label: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
    ];

    switch (user?.role) {
      case UserRole.ROLE_ADMIN:
        return [
          ...commonItems,
          { label: 'Programs', icon: <BookIcon />, path: '/dashboard/programs' },
          { label: 'Sessions', icon: <SessionIcon />, path: '/dashboard/sessions' },
          { label: 'Calendar', icon: <CalendarIcon />, path: '/dashboard/sessions/calendar' },
          { label: 'Attendance', icon: <AttendanceIcon />, path: '/dashboard/attendance' },
          { label: 'Quizzes', icon: <QuizIcon />, path: '/dashboard/quizzes' },
          { label: 'Users', icon: <PeopleIcon />, path: '/dashboard/users' },
          { label: 'Reports', icon: <ReportIcon />, path: '/dashboard/reports' },
          { label: 'Notifications', icon: <NotifIcon />, path: '/dashboard/notifications' },
        ];
      case UserRole.ROLE_TEACHER:
        return [
          ...commonItems,
          { label: 'Programs', icon: <BookIcon />, path: '/dashboard/programs' },
          { label: 'Sessions', icon: <SessionIcon />, path: '/dashboard/sessions' },
          { label: 'Calendar', icon: <CalendarIcon />, path: '/dashboard/sessions/calendar' },
          { label: 'Attendance', icon: <AttendanceIcon />, path: '/dashboard/attendance' },
          { label: 'Quizzes', icon: <QuizIcon />, path: '/dashboard/quizzes' },
          { label: 'Students', icon: <PeopleIcon />, path: '/dashboard/students' },
          { label: 'Notifications', icon: <NotifIcon />, path: '/dashboard/notifications' },
        ];
      case UserRole.ROLE_STUDENT:
        return [
          ...commonItems,
          { label: 'Programs', icon: <BookIcon />, path: '/dashboard/programs' },
          { label: 'My Enrollments', icon: <AssignmentIcon />, path: '/dashboard/enrollments' },
          { label: 'Sessions', icon: <SessionIcon />, path: '/dashboard/sessions' },
          { label: 'Calendar', icon: <CalendarIcon />, path: '/dashboard/sessions/calendar' },
          { label: 'Attendance', icon: <AttendanceIcon />, path: '/dashboard/attendance' },
          { label: 'Quizzes', icon: <QuizIcon />, path: '/dashboard/quizzes' },
          { label: 'Notifications', icon: <NotifIcon />, path: '/dashboard/notifications' },
        ];
      default:
        return commonItems;
    }
  };

  const navItems = getNavItems();

  const drawer = (
    <Box sx={{ overflow: 'auto' }}>
      <Box sx={{ padding: 2, textAlign: 'center' }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>
          Learning Platform
        </Typography>
      </Box>
      <Divider />
      <List>
        {navItems.map((item) => (
          <ListItem
            button
            key={item.label}
            onClick={() => {
              navigate(item.path);
              setMobileOpen(false);
            }}
            sx={{
              '&:hover': {
                backgroundColor: 'action.hover',
              },
            }}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      {/* App Bar */}
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
        }}
      >
        <Toolbar>
          {isMobile && (
            <IconButton
              color="inherit"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2, display: { md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
          )}
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Dashboard
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar
              sx={{
                bgcolor: 'secondary.main',
                cursor: 'pointer',
              }}
              onClick={handleMenuOpen}
            >
              {user?.username.charAt(0).toUpperCase()}
            </Avatar>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
              <MenuItem disabled>
                <Typography variant="body2">{user?.username}</Typography>
              </MenuItem>
              <MenuItem disabled>
                <Typography variant="caption">{user?.role}</Typography>
              </MenuItem>
              <Divider />
              <MenuItem onClick={() => navigate('/dashboard/settings')}>
                <SettingsIcon sx={{ mr: 1 }} /> Settings
              </MenuItem>
              <MenuItem onClick={handleLogout}>
                <LogoutIcon sx={{ mr: 1 }} /> Logout
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Box
        component="nav"
        sx={{
          width: { md: DRAWER_WIDTH },
          flexShrink: { md: 0 },
        }}
      >
        {isMobile ? (
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={handleDrawerToggle}
            ModalProps={{ keepMounted: true }}
            sx={{
              display: { xs: 'block', md: 'none' },
              '& .MuiDrawer-paper': {
                boxSizing: 'border-box',
                width: DRAWER_WIDTH,
              },
            }}
          >
            {drawer}
          </Drawer>
        ) : (
          <Drawer
            variant="permanent"
            sx={{
              display: { xs: 'none', md: 'block' },
              '& .MuiDrawer-paper': {
                boxSizing: 'border-box',
                width: DRAWER_WIDTH,
              },
            }}
            open
          >
            {drawer}
          </Drawer>
        )}
      </Box>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { xs: '100%', md: `calc(100% - ${DRAWER_WIDTH}px)` },
          mt: '64px',
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};

export default DashboardLayout;
