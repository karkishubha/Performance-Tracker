import { Box, Card, CardContent, LinearProgress, Stack, Typography } from '@mui/material';
import { SectionHeader } from '../components/SectionHeader';

const milestones = [
  'Concept note approved',
  'Community validation completed',
  'Partnership discussion started',
  'Funding pitch submitted',
];

export function ParticipantDashboard() {
  return (
    <Stack spacing={3}>
      <SectionHeader title="Participant Dashboard" subtitle="See your goals, milestones, achievements, and progress at a glance." />

      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' } }}>
        {[
          ['Profile Completion', '86%'],
          ['Goal Progress', '62%'],
          ['Upcoming Deadlines', '3'],
        ].map(([label, value]) => (
          <Card key={label}>
            <CardContent>
              <Typography variant="overline" color="text.secondary">
                {label}
              </Typography>
              <Typography variant="h4">{value}</Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 7fr) minmax(0, 5fr)' } }}>
        <Box>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Current Progress
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                You are on track to complete key incubator milestones this quarter.
              </Typography>
              <LinearProgress variant="determinate" value={62} sx={{ height: 12, borderRadius: 99, mb: 1.5 }} />
              <Typography variant="body2">62% overall completion</Typography>
            </CardContent>
          </Card>
        </Box>
        <Box>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Milestone Tracker
              </Typography>
              <Stack spacing={1.5}>
                {milestones.map((item, index) => (
                  <Box key={item} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ width: 28, height: 28, borderRadius: '50%', bgcolor: index < 2 ? 'secondary.main' : 'grey.300' }} />
                    <Typography>{item}</Typography>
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
