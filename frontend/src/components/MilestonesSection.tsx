import { useState } from 'react';
import {
  Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton, LinearProgress, MenuItem, Stack, TextField, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import FlagIcon from '@mui/icons-material/Flag';
import { useForm } from 'react-hook-form';
import { useMilestones, useSaveMilestone, useDeleteMilestone } from '../api/hooks';
import { MILESTONE_STATUS_LABELS, type Milestone } from '../api/types';

const STATUS_COLOR: Record<string, 'default' | 'success' | 'error'> = {
  pending: 'default',
  achieved: 'success',
  missed: 'error',
};

type MilestoneForm = {
  milestone_title: string;
  description: string;
  status: string;
  target_date: string;
  achieved_date: string;
};

export function MilestonesSection({ participantId, canEdit }: { participantId: string; canEdit: boolean }) {
  const { data: milestones = [], isLoading } = useMilestones(participantId);
  const save = useSaveMilestone(participantId);
  const remove = useDeleteMilestone(participantId);
  const [dialog, setDialog] = useState<{ open: boolean; milestone?: Milestone }>({ open: false });

  return (
    <Card>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="h6" fontWeight={700}>Milestones</Typography>
          {canEdit && (
            <Button size="small" variant="contained" startIcon={<AddIcon />} onClick={() => setDialog({ open: true })}>
              Add Milestone
            </Button>
          )}
        </Stack>

        {isLoading && <LinearProgress />}
        {!isLoading && milestones.length === 0 && (
          <Typography color="text.secondary" variant="body2">No milestones recorded yet.</Typography>
        )}

        <Stack spacing={1.25}>
          {milestones.map((m) => (
            <Stack key={m.id} direction="row" alignItems="flex-start" spacing={1.5}
              sx={{ py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
              <FlagIcon color={m.status === 'achieved' ? 'success' : m.status === 'missed' ? 'error' : 'disabled'} />
              <Box sx={{ flex: 1 }}>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Typography fontWeight={600}>{m.milestone_title}</Typography>
                  <Chip size="small" label={MILESTONE_STATUS_LABELS[m.status]} color={STATUS_COLOR[m.status]} />
                  {m.target_date && <Chip size="small" variant="outlined" label={`Target: ${m.target_date}`} />}
                  {m.achieved_date && <Chip size="small" variant="outlined" color="success" label={`Achieved: ${m.achieved_date}`} />}
                </Stack>
                {m.description && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{m.description}</Typography>
                )}
              </Box>
              {canEdit && (
                <Stack direction="row">
                  <IconButton size="small" onClick={() => setDialog({ open: true, milestone: m })}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small" color="error" onClick={() => {
                    if (confirm(`Delete milestone "${m.milestone_title}"?`)) remove.mutate(m.id);
                  }}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Stack>
              )}
            </Stack>
          ))}
        </Stack>
      </CardContent>

      {dialog.open && (
        <MilestoneDialog
          milestone={dialog.milestone}
          saving={save.isPending}
          onClose={() => setDialog({ open: false })}
          onSubmit={(values) => {
            save.mutate(
              { id: dialog.milestone?.id, participant: participantId, ...values },
              { onSuccess: () => setDialog({ open: false }) },
            );
          }}
        />
      )}
    </Card>
  );
}

function MilestoneDialog({ milestone, onClose, onSubmit, saving }: {
  milestone?: Milestone;
  onClose: () => void;
  onSubmit: (v: Partial<Milestone>) => void;
  saving: boolean;
}) {
  const { register, handleSubmit, formState: { errors } } = useForm<MilestoneForm>({
    defaultValues: {
      milestone_title: milestone?.milestone_title ?? '',
      description: milestone?.description ?? '',
      status: milestone?.status ?? 'pending',
      target_date: milestone?.target_date ?? '',
      achieved_date: milestone?.achieved_date ?? '',
    },
  });

  const submit = handleSubmit((v) => onSubmit({
    milestone_title: v.milestone_title,
    description: v.description,
    status: v.status as Milestone['status'],
    target_date: v.target_date || null,
    achieved_date: v.achieved_date || null,
  }));

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{milestone ? 'Edit Milestone' : 'Add Milestone'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField label="Milestone title" size="small" fullWidth
            {...register('milestone_title', { required: 'Required' })}
            error={!!errors.milestone_title} helperText={errors.milestone_title?.message} />
          <TextField label="Description" size="small" fullWidth multiline rows={2} {...register('description')} />
          <TextField label="Status" size="small" select fullWidth defaultValue={milestone?.status ?? 'pending'} {...register('status')}>
            {Object.entries(MILESTONE_STATUS_LABELS).map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
          </TextField>
          <Stack direction="row" spacing={2}>
            <TextField label="Target date" type="date" size="small" fullWidth
              slotProps={{ inputLabel: { shrink: true } }} {...register('target_date')} />
            <TextField label="Achieved date" type="date" size="small" fullWidth
              slotProps={{ inputLabel: { shrink: true } }} {...register('achieved_date')} />
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={submit} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
      </DialogActions>
    </Dialog>
  );
}
