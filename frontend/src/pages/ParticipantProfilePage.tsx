import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { Box, Card, CardContent, Chip, LinearProgress, List, ListItem, ListItemText, Stack, Typography } from '@mui/material';
import { api } from '../api/client';
import { SectionHeader } from '../components/SectionHeader';

type Participant = {
  id: string;
  project_title: string;
  project_description: string;
  overall_goal: string;
  current_status: string;
  linked_user: { first_name: string; last_name: string; email: string };
};

export function ParticipantProfilePage() {
  const { id } = useParams();

  const participantQuery = useQuery({
    queryKey: ['participant', id],
    queryFn: async () => {
      const response = await api.get<Participant>(`/participants/${id}/`);
      return response.data;
    },
    enabled: Boolean(id),
  });

  const participant = participantQuery.data;

  return (
    <Stack spacing={3}>
      <SectionHeader title="Participant Profile" subtitle="Detailed view of progress, mentoring support, and program outputs." />
      <Card>
        <CardContent>
          <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 8fr) minmax(0, 4fr)' } }}>
            <Box>
              <Typography variant="h5">{participant?.project_title ?? 'Participant project'}</Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                {participant?.project_description ?? 'Project description will load from the API.'}
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                <Chip label={participant?.current_status ?? 'status'} color="primary" />
                <Chip label={participant?.linked_user?.email ?? 'email'} variant="outlined" />
              </Stack>
            </Box>
            <Box>
              <Card variant="outlined" sx={{ bgcolor: 'rgba(0,87,163,0.04)' }}>
                <CardContent>
                  <Typography variant="overline" color="text.secondary">
                    Overall Progress
                  </Typography>
                  <Typography variant="h4">68%</Typography>
                  <LinearProgress value={68} variant="determinate" sx={{ mt: 1.5, height: 10, borderRadius: 99 }} />
                </CardContent>
              </Card>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' } }}>
        <Box>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Goals
              </Typography>
              <List dense>
                {['Validate business model', 'Improve product prototype', 'Secure partner support'].map((goal) => (
                  <ListItem key={goal} disableGutters divider>
                    <ListItemText primary={goal} secondary="Progress and due date sourced from goals API" />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Box>
        <Box>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Mentor Notes Timeline
              </Typography>
              <Stack spacing={1.5}>
                {['Great traction on community engagement.', 'Need follow-up on partnership evidence.', 'Prepare final quarter pitch deck.'].map((note) => (
                  <Box key={note} sx={{ p: 1.5, borderLeft: '4px solid', borderColor: 'secondary.main', bgcolor: 'rgba(0,163,163,0.05)', borderRadius: 1 }}>
                    <Typography>{note}</Typography>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Stack>
  );
}
