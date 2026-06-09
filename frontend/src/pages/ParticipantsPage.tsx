import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Box, Card, CardContent, Chip, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { api } from '../api/client';
import { SectionHeader } from '../components/SectionHeader';

type Participant = {
  id: string;
  project_title: string;
  thematic_area: string;
  organization_name: string;
  current_status: string;
  linked_user?: { first_name: string; last_name: string; full_name?: string };
};

export function ParticipantsPage() {
  const navigate = useNavigate();
  const { data } = useQuery({
    queryKey: ['participants'],
    queryFn: async () => {
      const response = await api.get<{ results?: Participant[] } | Participant[]>('/participants/');
      return Array.isArray(response.data) ? response.data : response.data.results ?? [];
    },
  });

  return (
    <Box>
      <SectionHeader title="Participants" subtitle="Browse incubator participants and open profile records." />
      <Card>
        <CardContent sx={{ p: 0 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Participant</TableCell>
                <TableCell>Project</TableCell>
                <TableCell>Thematic Area</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(data ?? []).map((participant) => (
                <TableRow key={participant.id} hover onClick={() => navigate(`/participants/${participant.id}`)} sx={{ cursor: 'pointer' }}>
                  <TableCell>
                    <Typography fontWeight={700}>
                      {participant.linked_user?.full_name ?? `${participant.linked_user?.first_name ?? ''} ${participant.linked_user?.last_name ?? ''}`.trim()}
                    </Typography>
                  </TableCell>
                  <TableCell>{participant.project_title}</TableCell>
                  <TableCell>{participant.thematic_area}</TableCell>
                  <TableCell>
                    <Chip size="small" label={participant.current_status} color={participant.current_status === 'active' ? 'success' : 'default'} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </Box>
  );
}
