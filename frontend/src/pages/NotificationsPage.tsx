import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert, Box, Button, Card, CardContent, Chip, List, ListItemButton, ListItemText,
  Stack, Typography, CircularProgress,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import { useState } from 'react';
import { api } from '../api/client';
import { SectionHeader } from '../components/SectionHeader';
import { useAuth } from '../hooks/useAuth';

type Notification = {
  id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at?: string;
};

export function NotificationsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isStaff = user?.role === 'admin' || user?.role === 'mentor';
  const [info, setInfo] = useState<string | null>(null);

  const { data = [], isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const response = await api.get<{ results?: Notification[] } | Notification[]>('/notifications/');
      return Array.isArray(response.data) ? response.data : response.data.results ?? [];
    },
  });

  const unreadCount = data.filter((n) => !n.is_read).length;

  const markRead = useMutation({
    mutationFn: (id: string) => api.patch(`/notifications/${id}/`, { is_read: true }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markAllRead = useMutation({
    mutationFn: () => api.post('/notifications/mark-all-read/'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const generate = useMutation({
    mutationFn: () => api.post<{ created: number }>('/notifications/generate/'),
    onSuccess: (res) => {
      setInfo(`Generated ${res.data.created} new notification${res.data.created === 1 ? '' : 's'}.`);
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  return (
    <Stack spacing={3}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" useFlexGap>
        <SectionHeader title="Notifications" subtitle="Deadline reminders, milestone alerts, and attention flags." />
        <Stack direction="row" spacing={1.5}>
          {isStaff && (
            <Button
              variant="outlined" startIcon={generate.isPending ? <CircularProgress size={16} /> : <RefreshIcon />}
              disabled={generate.isPending} onClick={() => { setInfo(null); generate.mutate(); }}
            >
              Generate
            </Button>
          )}
          <Button
            variant="contained" startIcon={<DoneAllIcon />}
            disabled={unreadCount === 0 || markAllRead.isPending}
            onClick={() => markAllRead.mutate()}
          >
            Mark all read{unreadCount ? ` (${unreadCount})` : ''}
          </Button>
        </Stack>
      </Stack>

      {info && <Alert severity="success" onClose={() => setInfo(null)}>{info}</Alert>}

      <Card>
        <CardContent>
          {isLoading && <CircularProgress />}
          {!isLoading && data.length === 0 && (
            <Typography color="text.secondary" sx={{ py: 2 }}>
              No notifications.{isStaff ? ' Use “Generate” to create deadline and attention reminders from current data.' : ''}
            </Typography>
          )}
          <List>
            {data.map((item) => (
              <ListItemButton
                key={item.id}
                divider
                alignItems="flex-start"
                onClick={() => { if (!item.is_read) markRead.mutate(item.id); }}
                sx={{ px: 1, bgcolor: item.is_read ? 'transparent' : 'rgba(0,87,163,0.05)', borderRadius: 1 }}
              >
                <ListItemText
                  primary={<Typography fontWeight={item.is_read ? 400 : 700}>{item.title}</Typography>}
                  secondary={item.message}
                />
                <Chip
                  label={item.is_read ? 'Read' : 'Unread'}
                  color={item.is_read ? 'default' : 'primary'}
                  size="small"
                  sx={{ ml: 1, mt: 0.5 }}
                />
              </ListItemButton>
            ))}
          </List>
        </CardContent>
      </Card>

      <Box sx={{ color: 'text.secondary', fontSize: 14 }}>
        Click an unread notification to mark it read.{isStaff ? ' Run “Generate” (or the generate_notifications management command on a schedule) to refresh reminders.' : ''}
      </Box>
    </Stack>
  );
}
