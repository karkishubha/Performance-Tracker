import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Box, Card, CardContent, Chip, Table, TableBody, TableCell, TableHead, TableRow, Typography, Button, Avatar, Stack } from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { api } from '../api/client';
import { SectionHeader } from '../components/SectionHeader';
import { AddParticipantDialog } from '../components/AddParticipantDialog';
import { useAuth } from '../hooks/useAuth';

type Participant = {
  id: string;
  project_title: string;
  project_title_label?: string;
  thematic_area: string;
  organization_name: string;
  current_status: string;
  age?: number;
  address?: string;
  phone?: string;
  short_intro?: string;
  profile_photo?: string;
  linked_user?: { first_name: string; last_name: string; full_name?: string; email: string };
};

export function ParticipantsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const isAdmin = user?.role === 'admin';

  const { data } = useQuery({
    queryKey: ['participants'],
    queryFn: async () => {
      const response = await api.get<{ results?: Participant[] } | Participant[]>('/participants/');
      return Array.isArray(response.data) ? response.data : response.data.results ?? [];
    },
  });

  const statusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'completed': return 'info';
      case 'paused': return 'warning';
      case 'withdrawn': return 'error';
      default: return 'default';
    }
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <div>
          <SectionHeader title="Participants" subtitle="Browse incubator participants and open profile records." />
        </div>
        {isAdmin && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setAddDialogOpen(true)}>
            Add Participant
          </Button>
        )}
      </Stack>

      <Card>
        <CardContent sx={{ p: 0 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                <TableCell>Photo</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Age</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Project</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(data ?? []).map((participant) => (
                <TableRow
                  key={participant.id}
                  hover
                  onClick={() => navigate(`/participants/${participant.id}`)}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell>
                    <Avatar
                      src={participant.profile_photo}
                      sx={{
                        width: 40,
                        height: 40,
                        backgroundColor: '#0057A3',
                      }}
                    >
                      {participant.linked_user?.first_name?.[0]}{participant.linked_user?.last_name?.[0]}
                    </Avatar>
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight={700}>
                      {participant.linked_user?.full_name ?? `${participant.linked_user?.first_name ?? ''} ${participant.linked_user?.last_name ?? ''}`.trim()}
                    </Typography>
                  </TableCell>
                  <TableCell>{participant.age ?? '—'}</TableCell>
                  <TableCell>{participant.phone || '—'}</TableCell>
                  <TableCell>
                    <Typography variant="body2" color="textSecondary">{participant.linked_user?.email}</Typography>
                  </TableCell>
                  <TableCell>{participant.project_title}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={participant.current_status}
                      color={statusColor(participant.current_status) as any}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AddParticipantDialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} />
    </Box>
  );
}
