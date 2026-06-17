import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Box, Card, CardContent, Chip, Table, TableBody, TableCell, TableHead, TableRow, Typography,
  Button, Avatar, Stack, MenuItem, TextField, IconButton, Tooltip, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Alert,
} from '@mui/material';
import { Add as AddIcon, DeleteOutline as DeleteIcon } from '@mui/icons-material';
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
  program_year?: number;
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
  const queryClient = useQueryClient();
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [toDelete, setToDelete] = useState<Participant | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const isAdmin = user?.role === 'admin';
  const isParticipant = user?.role === 'participant';

  const { data, isLoading } = useQuery({
    queryKey: ['participants'],
    queryFn: async () => {
      const response = await api.get<{ results?: Participant[] } | Participant[]>('/participants/');
      return Array.isArray(response.data) ? response.data : response.data.results ?? [];
    },
  });

  const participants = data ?? [];

  const years = useMemo(() => {
    const set = new Set<number>();
    participants.forEach((p) => { if (p.program_year != null) set.add(p.program_year); });
    return Array.from(set).sort((a, b) => b - a);
  }, [participants]);

  const visible = yearFilter === 'all'
    ? participants
    : participants.filter((p) => String(p.program_year) === yearFilter);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/participants/${id}/`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['participants'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setToDelete(null);
    },
    onError: () => setDeleteError('Could not delete this participant. Please try again.'),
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

  const nameOf = (p: Participant) =>
    p.linked_user?.full_name ?? `${p.linked_user?.first_name ?? ''} ${p.linked_user?.last_name ?? ''}`.trim();

  // Participants don't get the list — send them straight to their own profile.
  if (isParticipant) {
    if (isLoading) {
      return <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 300 }}><CircularProgress /></Box>;
    }
    return <Navigate to={participants[0] ? `/participants/${participants[0].id}` : '/'} replace />;
  }

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <div>
          <SectionHeader title="Participants" subtitle="Browse incubator participants by cohort year and open profile records." />
        </div>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <TextField
            select size="small" label="Program Year" value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)} sx={{ minWidth: 150 }}
          >
            <MenuItem value="all">All years</MenuItem>
            {years.map((y) => <MenuItem key={y} value={String(y)}>{y}</MenuItem>)}
          </TextField>
          {isAdmin && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setAddDialogOpen(true)}>
              Add Participant
            </Button>
          )}
        </Stack>
      </Stack>

      <Card>
        <CardContent sx={{ p: 0 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                <TableCell>Photo</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Year</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Project</TableCell>
                <TableCell>Status</TableCell>
                {isAdmin && <TableCell align="right">Actions</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {visible.map((participant) => (
                <TableRow
                  key={participant.id}
                  hover
                  onClick={() => navigate(`/participants/${participant.id}`)}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell>
                    <Avatar
                      src={participant.profile_photo}
                      sx={{ width: 40, height: 40, backgroundColor: '#0057A3' }}
                    >
                      {participant.linked_user?.first_name?.[0]}{participant.linked_user?.last_name?.[0]}
                    </Avatar>
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight={700}>{nameOf(participant)}</Typography>
                  </TableCell>
                  <TableCell>
                    {participant.program_year ? <Chip size="small" label={participant.program_year} /> : '—'}
                  </TableCell>
                  <TableCell>{participant.phone || '—'}</TableCell>
                  <TableCell>
                    <Typography variant="body2" color="textSecondary">{participant.linked_user?.email}</Typography>
                  </TableCell>
                  <TableCell>{participant.project_title}</TableCell>
                  <TableCell>
                    <Chip size="small" label={participant.current_status} color={statusColor(participant.current_status) as any} />
                  </TableCell>
                  {isAdmin && (
                    <TableCell align="right">
                      <Tooltip title="Delete participant">
                        <IconButton
                          size="small" color="error"
                          onClick={(e) => { e.stopPropagation(); setDeleteError(null); setToDelete(participant); }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  )}
                </TableRow>
              ))}
              {visible.length === 0 && (
                <TableRow>
                  <TableCell colSpan={isAdmin ? 8 : 7}>
                    <Typography color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
                      No participants{yearFilter !== 'all' ? ` for ${yearFilter}` : ''}.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AddParticipantDialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} />

      {/* Delete confirmation */}
      <Dialog open={Boolean(toDelete)} onClose={() => setToDelete(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete participant?</DialogTitle>
        <DialogContent>
          {deleteError && <Alert severity="error" sx={{ mb: 2 }}>{deleteError}</Alert>}
          <DialogContentText>
            This will permanently delete <strong>{toDelete ? nameOf(toDelete) : ''}</strong> and all of their
            goals, activities, achievements, milestones, mentor notes, and login account. This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setToDelete(null)} disabled={deleteMutation.isPending}>Cancel</Button>
          <Button
            color="error" variant="contained"
            disabled={deleteMutation.isPending}
            onClick={() => toDelete && deleteMutation.mutate(toDelete.id)}
          >
            {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
