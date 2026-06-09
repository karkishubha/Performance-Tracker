import { useQuery } from '@tanstack/react-query';
import { Box, Card, CardContent, Chip, List, ListItem, ListItemText, Stack } from '@mui/material';
import { api } from '../api/client';
import { SectionHeader } from '../components/SectionHeader';

type Notification = {
  id: string;
  title: string;
  message: string;
  is_read: boolean;
};

export function NotificationsPage() {
  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const response = await api.get<{ results?: Notification[] } | Notification[]>('/notifications/');
      return Array.isArray(response.data) ? response.data : response.data.results ?? [];
    },
  });

  return (
    <Stack spacing={3}>
      <SectionHeader title="Notifications" subtitle="Upcoming deadlines, achievement events, and mentoring reminders." />
      <Card>
        <CardContent>
          <List>
            {(data ?? []).map((item) => (
              <ListItem key={item.id} divider alignItems="flex-start" sx={{ px: 0 }}>
                <ListItemText primary={item.title} secondary={item.message} />
                <Chip label={item.is_read ? 'Read' : 'Unread'} color={item.is_read ? 'default' : 'primary'} size="small" />
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>
      <Box sx={{ color: 'text.secondary', fontSize: 14 }}>
        Future channels: email, SMS, and WhatsApp can plug into the same notification records.
      </Box>
    </Stack>
  );
}
