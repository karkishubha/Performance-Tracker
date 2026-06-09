import { Box, Card, CardContent, List, ListItem, ListItemText, Stack, Typography } from '@mui/material';
import { SectionHeader } from '../components/SectionHeader';
import { StatCard } from '../components/StatCard';

const assignedParticipants = [
  'Asha Karki',
  'Ramesh Magar',
  'Pranita Shrestha',
  'Bikash Rai',
];

const deadlines = [
  'Submit market validation report - tomorrow',
  'Follow-up call with Asha - Thursday',
  'Review partnership draft - Friday',
];

export function MentorDashboard() {
  return (
    <Stack spacing={3}>
      <SectionHeader title="Mentor Dashboard" subtitle="Track assigned participants, deadlines, and support actions." />

      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' } }}>
        {[
          ['Assigned Participants', '12', '4 need review'],
          ['Pending Activities', '19', '6 overdue'],
          ['Upcoming Deadlines', '8', 'Next 7 days'],
          ['Recent Updates', '14', 'Logged this month'],
        ].map(([label, value, helper]) => (
          <StatCard key={label} label={label} value={value} helper={helper} />
        ))}
      </Box>

      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' } }}>
        <Box>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Assigned Participants
              </Typography>
              <List dense>
                {assignedParticipants.map((name) => (
                  <ListItem key={name} disableGutters divider>
                    <ListItemText primary={name} secondary="Active incubator participant" />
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
                Upcoming Deadlines
              </Typography>
              <List dense>
                {deadlines.map((item) => (
                  <ListItem key={item} disableGutters divider>
                    <ListItemText primary={item} secondary="Action required" />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Stack>
  );
}
