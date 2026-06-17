import { AppBar, Box, Button, Divider, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography } from '@mui/material';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import AssessmentRoundedIcon from '@mui/icons-material/AssessmentRounded';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import { useQuery } from '@tanstack/react-query';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../hooks/useAuth';

const drawerWidth = 280;

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isParticipant = user?.role === 'participant';

  // Participants get a direct link to their own profile (no participant list).
  const { data: ownProfileId } = useQuery({
    queryKey: ['my-profile-id'],
    enabled: isParticipant,
    queryFn: async () => {
      const res = await api.get<{ results?: { id: string }[] } | { id: string }[]>('/participants/');
      const list = Array.isArray(res.data) ? res.data : res.data.results ?? [];
      return list[0]?.id ?? null;
    },
  });

  const navItems = isParticipant
    ? [
        { label: 'My Dashboard', path: '/', icon: <DashboardRoundedIcon fontSize="small" /> },
        { label: 'My Profile', path: ownProfileId ? `/participants/${ownProfileId}` : '/', icon: <PersonRoundedIcon fontSize="small" /> },
        { label: 'My Report', path: '/reports', icon: <AssessmentRoundedIcon fontSize="small" /> },
        { label: 'Notifications', path: '/notifications', icon: <NotificationsRoundedIcon fontSize="small" /> },
      ]
    : [
        { label: 'Dashboard', path: '/', icon: <DashboardRoundedIcon fontSize="small" /> },
        { label: 'Participants', path: '/participants', icon: <GroupsRoundedIcon fontSize="small" /> },
        { label: 'Reports', path: '/reports', icon: <AssessmentRoundedIcon fontSize="small" /> },
        { label: 'Notifications', path: '/notifications', icon: <NotificationsRoundedIcon fontSize="small" /> },
      ];

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          bgcolor: 'rgba(248, 249, 250, 0.88)',
          color: 'text.primary',
          borderBottom: '1px solid rgba(16, 35, 61, 0.08)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', gap: 2 }}>
          <Box>
            <Typography variant="overline" color="primary">
              Accountability Lab Nepal
            </Typography>
            <Typography variant="subtitle1" fontWeight={700}>
              Performance Tracking System
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="body2" color="text.secondary">
              {user?.full_name ?? user?.email}
            </Typography>
            <Button variant="outlined" startIcon={<LogoutRoundedIcon />} onClick={handleLogout}>
              Sign out
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            borderRight: '1px solid rgba(16, 35, 61, 0.08)',
            background: 'linear-gradient(180deg, #10233D 0%, #173B66 100%)',
            color: '#F8F9FA',
          },
        }}
      >
        <Toolbar sx={{ minHeight: 92, px: 3, display: 'flex', alignItems: 'center' }}>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: '-0.03em' }}>
              ALN
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.78 }}>
              Performance Tracking
            </Typography>
          </Box>
        </Toolbar>
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.12)' }} />
        <List sx={{ px: 1.5, py: 2 }}>
          {navItems.map((item) => (
            <ListItemButton
              key={item.path}
              component={NavLink}
              to={item.path}
              sx={{
                mb: 0.75,
                borderRadius: 2,
                color: '#F8F9FA',
                '&.active': {
                  backgroundColor: 'rgba(0, 163, 163, 0.2)',
                  color: '#FFFFFF',
                },
              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          ))}
        </List>
        <Box sx={{ mt: 'auto', p: 3, opacity: 0.82 }}>
          <Typography variant="caption">Signed in as</Typography>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            {user?.role ?? 'user'}
          </Typography>
        </Box>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, sm: 3 }, width: { md: `calc(100% - ${drawerWidth}px)` } }}>
        <Toolbar />
        <Outlet key={location.pathname} />
      </Box>
    </Box>
  );
}
