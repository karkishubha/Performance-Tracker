import { Box, Card, CardContent, Stack, Typography } from '@mui/material';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { SectionHeader } from '../components/SectionHeader';
import { StatCard } from '../components/StatCard';

const goalData = [
  { name: 'Completed', value: 42 },
  { name: 'In Progress', value: 28 },
  { name: 'Delayed', value: 6 },
];

const progressData = [
  { name: 'A1', progress: 92 },
  { name: 'A2', progress: 78 },
  { name: 'A3', progress: 61 },
  { name: 'A4', progress: 88 },
  { name: 'A5', progress: 34 },
];

const achievementsData = [
  { name: 'Award', value: 8 },
  { name: 'Training', value: 14 },
  { name: 'Media', value: 5 },
  { name: 'Partnership', value: 11 },
];

const mentorLoadData = [
  { name: 'Mina', participants: 6 },
  { name: 'Raju', participants: 5 },
  { name: 'Sangita', participants: 8 },
  { name: 'Niraj', participants: 4 },
];

const trendData = [
  { month: 'Jan', progress: 18 },
  { month: 'Feb', progress: 25 },
  { month: 'Mar', progress: 31 },
  { month: 'Apr', progress: 39 },
  { month: 'May', progress: 47 },
  { month: 'Jun', progress: 56 },
];

const colors = ['#0057A3', '#00A3A3', '#F4A300', '#4A88C2'];

export function AdminDashboard() {
  return (
    <Stack spacing={3}>
      <SectionHeader
        title="Admin Dashboard"
        subtitle="A program overview for participant progress, mentoring load, outcomes, and attention flags."
      />

      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' } }}>
        {[
          ['Total Participants', '64', '+5 this month'],
          ['Active Participants', '58', '90.6% active'],
          ['Participants Requiring Attention', '7', 'Below 40% completion'],
          ['Total Goals', '126', '42 completed'],
          ['Completed Goals', '42', '33.3% complete'],
          ['Total Achievements', '38', 'Across 4 categories'],
        ].map(([label, value, helper]) => (
          <StatCard key={label} label={label} value={value} helper={helper} />
        ))}
      </Box>

      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' } }}>
        <Box>
          <Card>
            <CardContent>
              <SectionHeader title="Goal Completion" subtitle="Completed, in progress, and delayed goals." />
              <Box sx={{ height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={goalData} dataKey="value" nameKey="name" innerRadius={70} outerRadius={110} paddingAngle={4}>
                      {goalData.map((entry, index) => (
                        <Cell key={entry.name} fill={colors[index % colors.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Box>
        <Box>
          <Card>
            <CardContent>
              <SectionHeader title="Achievement Categories" subtitle="Distribution of recorded achievement types." />
              <Box sx={{ height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={achievementsData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={110} paddingAngle={3}>
                      {achievementsData.map((entry, index) => (
                        <Cell key={entry.name} fill={colors[index % colors.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 7fr) minmax(0, 5fr)' } }}>
        <Box>
          <Card>
            <CardContent>
              <SectionHeader title="Progress by Participant" subtitle="Current completion percentage across a sample cohort." />
              <Box sx={{ height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={progressData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(16,35,61,0.1)" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="progress" radius={[12, 12, 0, 0]} fill="#0057A3" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Box>

        <Box>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <SectionHeader title="Mentor Workload" subtitle="Participants per mentor in the incubator cohort." />
              <Box sx={{ height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mentorLoadData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(16,35,61,0.1)" />
                    <XAxis type="number" />
                    <YAxis type="category" dataKey="name" width={80} />
                    <Tooltip />
                    <Bar dataKey="participants" radius={[0, 12, 12, 0]} fill="#00A3A3" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>

      <Box>
          <Card>
            <CardContent>
              <SectionHeader title="Monthly Progress Trend" subtitle="Aggregate program progress over time." />
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(16,35,61,0.1)" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="progress" stroke="#F4A300" strokeWidth={4} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
      </Box>
    </Stack>
  );
}
