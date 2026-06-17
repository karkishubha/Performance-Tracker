import { useState } from 'react';
import {
  Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton, LinearProgress, MenuItem, Stack, TextField, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { useForm } from 'react-hook-form';
import { useAchievements, useSaveAchievement, useDeleteAchievement } from '../api/hooks';
import { ACHIEVEMENT_CATEGORY_LABELS, type Achievement } from '../api/types';

type AchievementForm = {
  title: string;
  description: string;
  category: string;
  achievement_date: string;
};

export function AchievementsSection({ participantId, canEdit }: { participantId: string; canEdit: boolean }) {
  const { data: achievements = [], isLoading } = useAchievements(participantId);
  const save = useSaveAchievement(participantId);
  const remove = useDeleteAchievement(participantId);
  const [dialog, setDialog] = useState<{ open: boolean; achievement?: Achievement }>({ open: false });

  return (
    <Card>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="h6" fontWeight={700}>Achievements</Typography>
          {canEdit && (
            <Button size="small" variant="contained" startIcon={<AddIcon />} onClick={() => setDialog({ open: true })}>
              Add Achievement
            </Button>
          )}
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Record accomplishments — including those outside the original plan (new opportunities, recognition, extra outputs).
        </Typography>

        {isLoading && <LinearProgress />}
        {!isLoading && achievements.length === 0 && (
          <Typography color="text.secondary" variant="body2">No achievements recorded yet.</Typography>
        )}

        <Stack spacing={1.5}>
          {achievements.map((a) => (
            <Card key={a.id} variant="outlined">
              <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', '&:last-child': { pb: 2 } }}>
                <EmojiEventsIcon color="warning" />
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                    <Typography fontWeight={700}>{a.title}</Typography>
                    <Chip size="small" label={a.category_display ?? ACHIEVEMENT_CATEGORY_LABELS[a.category]} color="secondary" />
                    <Chip size="small" variant="outlined" label={a.achievement_date} />
                  </Stack>
                  {a.description && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{a.description}</Typography>
                  )}
                </Box>
                {canEdit && (
                  <Stack direction="row">
                    <IconButton size="small" onClick={() => setDialog({ open: true, achievement: a })}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => {
                      if (confirm(`Delete achievement "${a.title}"?`)) remove.mutate(a.id);
                    }}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                )}
              </CardContent>
            </Card>
          ))}
        </Stack>
      </CardContent>

      {dialog.open && (
        <AchievementDialog
          achievement={dialog.achievement}
          saving={save.isPending}
          onClose={() => setDialog({ open: false })}
          onSubmit={(values) => {
            save.mutate(
              { id: dialog.achievement?.id, participant: participantId, ...values },
              { onSuccess: () => setDialog({ open: false }) },
            );
          }}
        />
      )}
    </Card>
  );
}

function AchievementDialog({ achievement, onClose, onSubmit, saving }: {
  achievement?: Achievement;
  onClose: () => void;
  onSubmit: (v: Partial<Achievement>) => void;
  saving: boolean;
}) {
  const { register, handleSubmit, formState: { errors } } = useForm<AchievementForm>({
    defaultValues: {
      title: achievement?.title ?? '',
      description: achievement?.description ?? '',
      category: achievement?.category ?? 'other',
      achievement_date: achievement?.achievement_date ?? new Date().toISOString().split('T')[0],
    },
  });

  const submit = handleSubmit((v) => onSubmit({
    title: v.title,
    description: v.description,
    category: v.category as Achievement['category'],
    achievement_date: v.achievement_date,
  }));

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{achievement ? 'Edit Achievement' : 'Add Achievement'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField label="Title" size="small" fullWidth
            {...register('title', { required: 'Required' })}
            error={!!errors.title} helperText={errors.title?.message} />
          <TextField label="Description" size="small" fullWidth multiline rows={3} {...register('description')} />
          <Stack direction="row" spacing={2}>
            <TextField label="Category" size="small" select fullWidth defaultValue={achievement?.category ?? 'other'} {...register('category')}>
              {Object.entries(ACHIEVEMENT_CATEGORY_LABELS).map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
            </TextField>
            <TextField label="Date" type="date" size="small" fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
              {...register('achievement_date', { required: 'Required' })}
              error={!!errors.achievement_date} helperText={errors.achievement_date?.message} />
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
