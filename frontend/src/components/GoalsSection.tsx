import { useState } from 'react';
import {
  Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton, LinearProgress, MenuItem, Stack, TextField, Tooltip, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import PlaylistAddIcon from '@mui/icons-material/PlaylistAdd';
import { useForm } from 'react-hook-form';
import {
  useGoals, useSaveGoal, useDeleteGoal, useSaveActivity, useDeleteActivity,
} from '../api/hooks';
import {
  ACTIVITY_STATUS_LABELS, GOAL_STATUS_LABELS, type Activity, type Goal,
} from '../api/types';

const GOAL_STATUS_COLOR: Record<string, 'default' | 'success' | 'info' | 'warning' | 'error'> = {
  not_started: 'default',
  in_progress: 'info',
  completed: 'success',
  delayed: 'error',
};

const PRIORITY_COLOR: Record<string, 'default' | 'error' | 'warning' | 'info'> = {
  high: 'error',
  medium: 'warning',
  low: 'info',
};

type GoalForm = {
  title: string;
  description: string;
  priority: string;
  status: string;
  progress_percentage: string;
  target_date: string;
};

type ActivityForm = {
  title: string;
  description: string;
  status: string;
  completion_percentage: string;
  due_date: string;
};

export function GoalsSection({ participantId, canEdit }: { participantId: string; canEdit: boolean }) {
  const { data: goals = [], isLoading } = useGoals(participantId);
  const saveGoal = useSaveGoal(participantId);
  const deleteGoal = useDeleteGoal(participantId);
  const saveActivity = useSaveActivity(participantId);
  const deleteActivity = useDeleteActivity(participantId);

  const [goalDialog, setGoalDialog] = useState<{ open: boolean; goal?: Goal }>({ open: false });
  const [activityDialog, setActivityDialog] = useState<{ open: boolean; goalId?: string; activity?: Activity }>({ open: false });

  const toggleActivity = (activity: Activity) => {
    const next = activity.status === 'completed' ? 'pending' : 'completed';
    saveActivity.mutate({
      id: activity.id,
      status: next as Activity['status'],
      completion_percentage: next === 'completed' ? 100 : 0,
    });
  };

  return (
    <Card>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="h6" fontWeight={700}>Goals &amp; Activities</Typography>
          {canEdit && (
            <Button size="small" variant="contained" startIcon={<AddIcon />} onClick={() => setGoalDialog({ open: true })}>
              Add Goal
            </Button>
          )}
        </Stack>

        {isLoading && <LinearProgress />}
        {!isLoading && goals.length === 0 && (
          <Typography color="text.secondary" variant="body2">No goals recorded yet.</Typography>
        )}

        <Stack spacing={2}>
          {goals.map((goal) => (
            <Card key={goal.id} variant="outlined">
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                  <Box sx={{ flex: 1 }}>
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                      <Typography fontWeight={700}>{goal.title}</Typography>
                      <Chip size="small" label={GOAL_STATUS_LABELS[goal.status]} color={GOAL_STATUS_COLOR[goal.status]} />
                      <Chip size="small" variant="outlined" label={`${goal.priority} priority`} color={PRIORITY_COLOR[goal.priority]} />
                      {goal.target_date && <Chip size="small" variant="outlined" label={`Target: ${goal.target_date}`} />}
                    </Stack>
                    {goal.description && (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{goal.description}</Typography>
                    )}
                  </Box>
                  {canEdit && (
                    <Stack direction="row">
                      <Tooltip title="Add activity">
                        <IconButton size="small" onClick={() => setActivityDialog({ open: true, goalId: goal.id })}>
                          <PlaylistAddIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit goal">
                        <IconButton size="small" onClick={() => setGoalDialog({ open: true, goal })}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete goal">
                        <IconButton size="small" color="error" onClick={() => {
                          if (confirm(`Delete goal "${goal.title}"?`)) deleteGoal.mutate(goal.id);
                        }}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  )}
                </Stack>

                <Box sx={{ mt: 1.5, mb: 1 }}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="caption" color="text.secondary">Progress</Typography>
                    <Typography variant="caption" fontWeight={600}>{goal.progress_percentage}%</Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={goal.progress_percentage} sx={{ height: 8, borderRadius: 99 }} />
                </Box>

                {/* Activities */}
                <Stack spacing={0.5} sx={{ mt: 1 }}>
                  {goal.activities.map((activity) => (
                    <Stack key={activity.id} direction="row" alignItems="center" spacing={1}
                      sx={{ py: 0.5, borderTop: '1px dashed', borderColor: 'divider' }}>
                      <Tooltip title={canEdit ? 'Toggle completed' : ''}>
                        <span>
                          <IconButton size="small" disabled={!canEdit} onClick={() => toggleActivity(activity)}>
                            {activity.status === 'completed'
                              ? <CheckCircleIcon fontSize="small" color="success" />
                              : <RadioButtonUncheckedIcon fontSize="small" color="disabled" />}
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Typography variant="body2" sx={{
                        flex: 1,
                        textDecoration: activity.status === 'completed' ? 'line-through' : 'none',
                        color: activity.status === 'completed' ? 'text.secondary' : 'text.primary',
                      }}>
                        {activity.title}
                        {activity.due_date && (
                          <Typography component="span" variant="caption" color="text.secondary"> · due {activity.due_date}</Typography>
                        )}
                      </Typography>
                      <Chip size="small" variant="outlined"
                        label={ACTIVITY_STATUS_LABELS[activity.status]}
                        color={activity.status === 'completed' ? 'success' : activity.status === 'ongoing' ? 'info' : 'default'} />
                      {canEdit && (
                        <>
                          <IconButton size="small" onClick={() => setActivityDialog({ open: true, goalId: goal.id, activity })}>
                            <EditIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                          <IconButton size="small" color="error" onClick={() => {
                            if (confirm(`Delete activity "${activity.title}"?`)) deleteActivity.mutate(activity.id);
                          }}>
                            <DeleteIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </>
                      )}
                    </Stack>
                  ))}
                  {goal.activities.length === 0 && (
                    <Typography variant="caption" color="text.secondary" sx={{ pl: 1 }}>No activities yet.</Typography>
                  )}
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      </CardContent>

      {goalDialog.open && (
        <GoalDialog
          goal={goalDialog.goal}
          onClose={() => setGoalDialog({ open: false })}
          onSubmit={(values) => {
            saveGoal.mutate(
              { id: goalDialog.goal?.id, participant: participantId, ...values },
              { onSuccess: () => setGoalDialog({ open: false }) },
            );
          }}
          saving={saveGoal.isPending}
        />
      )}

      {activityDialog.open && activityDialog.goalId && (
        <ActivityDialog
          activity={activityDialog.activity}
          onClose={() => setActivityDialog({ open: false })}
          onSubmit={(values) => {
            saveActivity.mutate(
              { id: activityDialog.activity?.id, goal: activityDialog.goalId!, ...values },
              { onSuccess: () => setActivityDialog({ open: false }) },
            );
          }}
          saving={saveActivity.isPending}
        />
      )}
    </Card>
  );
}

function GoalDialog({ goal, onClose, onSubmit, saving }: {
  goal?: Goal;
  onClose: () => void;
  onSubmit: (v: Partial<Goal>) => void;
  saving: boolean;
}) {
  const { register, handleSubmit, formState: { errors } } = useForm<GoalForm>({
    defaultValues: {
      title: goal?.title ?? '',
      description: goal?.description ?? '',
      priority: goal?.priority ?? 'medium',
      status: goal?.status ?? 'not_started',
      progress_percentage: goal ? String(goal.progress_percentage) : '0',
      target_date: goal?.target_date ?? '',
    },
  });

  const submit = handleSubmit((v) => onSubmit({
    title: v.title,
    description: v.description,
    priority: v.priority as Goal['priority'],
    status: v.status as Goal['status'],
    progress_percentage: Number(v.progress_percentage) || 0,
    target_date: v.target_date || null,
  }));

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{goal ? 'Edit Goal' : 'Add Goal'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField label="Goal title" size="small" fullWidth
            {...register('title', { required: 'Required' })}
            error={!!errors.title} helperText={errors.title?.message} />
          <TextField label="Description" size="small" fullWidth multiline rows={3} {...register('description')} />
          <Stack direction="row" spacing={2}>
            <TextField label="Priority" size="small" select fullWidth defaultValue={goal?.priority ?? 'medium'} {...register('priority')}>
              <MenuItem value="high">High</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="low">Low</MenuItem>
            </TextField>
            <TextField label="Status" size="small" select fullWidth defaultValue={goal?.status ?? 'not_started'} {...register('status')}>
              {Object.entries(GOAL_STATUS_LABELS).map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
            </TextField>
          </Stack>
          <Stack direction="row" spacing={2}>
            <TextField label="Progress %" type="number" size="small" fullWidth
              slotProps={{ htmlInput: { min: 0, max: 100 } }} {...register('progress_percentage')} />
            <TextField label="Target date" type="date" size="small" fullWidth
              slotProps={{ inputLabel: { shrink: true } }} {...register('target_date')} />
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

function ActivityDialog({ activity, onClose, onSubmit, saving }: {
  activity?: Activity;
  onClose: () => void;
  onSubmit: (v: Partial<Activity>) => void;
  saving: boolean;
}) {
  const { register, handleSubmit, formState: { errors } } = useForm<ActivityForm>({
    defaultValues: {
      title: activity?.title ?? '',
      description: activity?.description ?? '',
      status: activity?.status ?? 'pending',
      completion_percentage: activity ? String(activity.completion_percentage) : '0',
      due_date: activity?.due_date ?? '',
    },
  });

  const submit = handleSubmit((v) => onSubmit({
    title: v.title,
    description: v.description,
    status: v.status as Activity['status'],
    completion_percentage: Number(v.completion_percentage) || 0,
    due_date: v.due_date || null,
  }));

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{activity ? 'Edit Activity' : 'Add Activity'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField label="Activity title" size="small" fullWidth
            {...register('title', { required: 'Required' })}
            error={!!errors.title} helperText={errors.title?.message} />
          <TextField label="Description" size="small" fullWidth multiline rows={2} {...register('description')} />
          <Stack direction="row" spacing={2}>
            <TextField label="Status" size="small" select fullWidth defaultValue={activity?.status ?? 'pending'} {...register('status')}>
              {Object.entries(ACTIVITY_STATUS_LABELS).map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
            </TextField>
            <TextField label="Completion %" type="number" size="small" fullWidth
              slotProps={{ htmlInput: { min: 0, max: 100 } }} {...register('completion_percentage')} />
          </Stack>
          <TextField label="Due date" type="date" size="small" fullWidth
            slotProps={{ inputLabel: { shrink: true } }} {...register('due_date')} />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={submit} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
      </DialogActions>
    </Dialog>
  );
}
