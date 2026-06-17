import { Box, Button, Card, CardContent, Chip, LinearProgress, Stack, Typography } from '@mui/material';
import FlagIcon from '@mui/icons-material/Flag';
import { useNavigate } from 'react-router-dom';
import { SectionHeader } from '../components/SectionHeader';
import { StatCard } from '../components/StatCard';
import { useDashboard } from '../api/hooks';
import { MILESTONE_STATUS_LABELS, type ParticipantDashboardData } from '../api/types';

const STATUS_COLOR: Record<string, 'default' | 'success' | 'error'> = {
  pending: 'default',
  achieved: 'success',
  missed: 'error',
};

export function ParticipantDashboard() {
  const navigate = useNavigate();
  const { data, isLoading } = useDashboard();

  if (isLoading || !data) {
    return (
      <Stack spacing={3}>
        <SectionHeader title="My Dashboard" subtitle="Your goals, milestones, and progress." />
        <LinearProgress />
      </Stack>
    );
  }

  const d = data as ParticipantDashboardData;

  if (!d.profile_id) {
    return (
      <Stack spacing={3}>
        <SectionHeader title="My Dashboard" subtitle="Your goals, milestones, and progress." />
        <Card><CardContent>
          <Typography color="text.secondary">
            No participant profile is linked to your account yet. Please contact your program administrator.
          </Typography>
        </CardContent></Card>
      </Stack>
    );
  }

  const progress = d.goal_progress ?? 0;
  const milestones = d.milestones ?? [];

  return (
    <Stack spacing={3}>
      <SectionHeader title="My Dashboard" subtitle="See your goals, milestones, achievements, and progress at a glance." />

      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' } }}>
        <StatCard label="Goal Progress" value={`${progress}%`} helper={`${d.goals_completed ?? 0}/${d.goals_total ?? 0} goals complete`} />
        <StatCard label="Total Goals" value={d.goals_total ?? 0} />
        <StatCard label="Achievements" value={d.achievements ?? 0} />
      </Box>

      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 7fr) minmax(0, 5fr)' } }}>
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 1 }}>Current Progress</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              {d.project_title}
            </Typography>
            <LinearProgress variant="determinate" value={progress} sx={{ height: 12, borderRadius: 99, mb: 1 }} />
            <Typography variant="body2">{progress}% overall goal completion</Typography>
            <Button variant="outlined" size="small" sx={{ mt: 2 }} onClick={() => navigate(`/participants/${d.profile_id}`)}>
              View my full profile
            </Button>
          </CardContent>
        </Card>
        <Card sx={{ height: '100%' }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>Milestone Tracker</Typography>
            {milestones.length === 0 ? (
              <Typography variant="body2" color="text.secondary">No milestones recorded yet.</Typography>
            ) : (
              <Stack spacing={1.25}>
                {milestones.map((m) => (
                  <Stack key={m.id} direction="row" alignItems="center" spacing={1.5}>
                    <FlagIcon fontSize="small"
                      color={m.status === 'achieved' ? 'success' : m.status === 'missed' ? 'error' : 'disabled'} />
                    <Typography sx={{ flex: 1 }} variant="body2">{m.title}</Typography>
                    <Chip size="small" label={MILESTONE_STATUS_LABELS[m.status]} color={STATUS_COLOR[m.status]} />
                  </Stack>
                ))}
              </Stack>
            )}
          </CardContent>
        </Card>
      </Box>
    </Stack>
  );
}
