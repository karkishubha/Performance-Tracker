import { useState } from 'react';
import { Box, Card, CardContent, Chip, LinearProgress, List, ListItemButton, ListItemText, MenuItem, Stack, TextField, Typography } from '@mui/material';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { SectionHeader } from '../components/SectionHeader';
import { StatCard } from '../components/StatCard';
import { useDashboard } from '../api/hooks';
import type { AdminDashboardData } from '../api/types';

const colors = ['#0057A3', '#00A3A3', '#F4A300', '#4A88C2', '#9C27B0', '#E57373'];

export function AdminDashboard() {
  const navigate = useNavigate();
  const [year, setYear] = useState<string>('all');
  const { data, isLoading } = useDashboard(year);

  if (isLoading || !data) {
    return (
      <Stack spacing={3}>
        <SectionHeader title="Admin Dashboard" subtitle="Program overview." />
        <LinearProgress />
      </Stack>
    );
  }

  const d = data as AdminDashboardData;
  const t = d.totals;
  const completionRate = t.goals ? Math.round((t.goals_completed / t.goals) * 100) : 0;
  const activeRate = t.participants ? Math.round((t.active / t.participants) * 100) : 0;

  return (
    <Stack spacing={3}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" useFlexGap>
        <SectionHeader
          title="Admin Dashboard"
          subtitle="Program overview of participant progress, outcomes, and attention flags."
        />
        <TextField
          select size="small" label="Program Year" value={year}
          onChange={(e) => setYear(e.target.value)} sx={{ minWidth: 160 }}
        >
          <MenuItem value="all">All years</MenuItem>
          {(d.available_years ?? []).map((y) => <MenuItem key={y} value={String(y)}>{y}</MenuItem>)}
        </TextField>
      </Stack>

      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' } }}>
        <StatCard label="Total Participants" value={t.participants} helper={`${t.active} active`} />
        <StatCard label="Active Participants" value={t.active} helper={`${activeRate}% active`} />
        <StatCard label="Needs Attention" value={t.attention} helper="Below 40% goal progress" />
        <StatCard label="Total Goals" value={t.goals} helper={`${t.goals_completed} completed`} />
        <StatCard label="Goal Completion" value={`${completionRate}%`} helper={`${t.goals_completed}/${t.goals} goals`} />
        <StatCard label="Achievements" value={t.achievements} helper={`${t.progress_updates} progress updates`} />
      </Box>

      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' } }}>
        <Card>
          <CardContent>
            <SectionHeader title="Goal Status" subtitle="Distribution of goals by status." />
            {t.goals === 0 ? <Empty /> : (
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={d.goal_status} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} paddingAngle={4}>
                      {d.goal_status.map((entry, index) => (
                        <Cell key={entry.name} fill={colors[index % colors.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <SectionHeader title="Achievement Categories" subtitle="Recorded achievement types." />
            {d.achievement_categories.length === 0 ? <Empty /> : (
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={d.achievement_categories} dataKey="value" nameKey="name" innerRadius={55} outerRadius={100} paddingAngle={3}>
                      {d.achievement_categories.map((entry, index) => (
                        <Cell key={entry.name} fill={colors[index % colors.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>

      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 7fr) minmax(0, 5fr)' } }}>
        <Card>
          <CardContent>
            <SectionHeader title="Progress by Participant" subtitle="Average goal completion per participant." />
            {d.participant_progress.length === 0 ? <Empty /> : (
              <Box sx={{ height: Math.max(280, d.participant_progress.length * 38) }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={d.participant_progress} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(16,35,61,0.1)" />
                    <XAxis type="number" domain={[0, 100]} />
                    <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="progress" radius={[0, 8, 8, 0]} fill="#0057A3" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            )}
          </CardContent>
        </Card>

        <Card sx={{ height: '100%' }}>
          <CardContent>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
              <WarningAmberRoundedIcon color="warning" />
              <Typography variant="h6" fontWeight={700}>Needs Additional Support</Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              Participants below 40% goal progress.
            </Typography>
            {d.attention_list.length === 0 ? (
              <Typography variant="body2" color="success.main">All participants are on track. 🎉</Typography>
            ) : (
              <List dense>
                {d.attention_list.map((row) => (
                  <ListItemButton key={row.id} divider onClick={() => navigate(`/participants/${row.id}`)}>
                    <ListItemText primary={row.name} secondary={`${row.progress}% progress`} />
                    <Chip size="small" color="warning" label={`${row.progress}%`} />
                  </ListItemButton>
                ))}
              </List>
            )}
          </CardContent>
        </Card>
      </Box>
    </Stack>
  );
}

function Empty() {
  return (
    <Box sx={{ height: 120, display: 'grid', placeItems: 'center' }}>
      <Typography variant="body2" color="text.secondary">No data yet.</Typography>
    </Box>
  );
}
