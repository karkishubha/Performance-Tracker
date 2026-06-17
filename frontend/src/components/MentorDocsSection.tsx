import { useState } from 'react';
import {
  Box, Button, Card, CardContent, Dialog, DialogActions, DialogContent, DialogTitle, Divider,
  IconButton, LinearProgress, Stack, TextField, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import { useForm } from 'react-hook-form';
import {
  useProgressUpdates, useSaveProgressUpdate, useDeleteProgressUpdate,
  useMentorNotes, useSaveMentorNote, useDeleteMentorNote,
} from '../api/hooks';
import type { MentorNote, ProgressUpdate } from '../api/types';

type UpdateForm = {
  summary: string;
  challenges: string;
  lessons_learned: string;
  next_steps: string;
};

export function MentorDocsSection({ participantId, canEdit }: { participantId: string; canEdit: boolean }) {
  const { data: updates = [], isLoading: loadingUpdates } = useProgressUpdates(participantId);
  const { data: notes = [], isLoading: loadingNotes } = useMentorNotes(participantId);
  const saveUpdate = useSaveProgressUpdate(participantId);
  const deleteUpdate = useDeleteProgressUpdate(participantId);
  const saveNote = useSaveMentorNote(participantId);
  const deleteNote = useDeleteMentorNote(participantId);

  const [updateDialog, setUpdateDialog] = useState<{ open: boolean; update?: ProgressUpdate }>({ open: false });
  const [noteDialog, setNoteDialog] = useState<{ open: boolean; note?: MentorNote }>({ open: false });

  return (
    <Stack spacing={3}>
      {/* Progress Updates */}
      <Card>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Typography variant="h6" fontWeight={700}>Progress Updates</Typography>
            {canEdit && (
              <Button size="small" variant="contained" startIcon={<AddIcon />} onClick={() => setUpdateDialog({ open: true })}>
                Add Update
              </Button>
            )}
          </Stack>
          {loadingUpdates && <LinearProgress />}
          {!loadingUpdates && updates.length === 0 && (
            <Typography color="text.secondary" variant="body2">No progress updates logged yet.</Typography>
          )}
          <Stack spacing={1.5}>
            {updates.map((u) => (
              <Card key={u.id} variant="outlined">
                <CardContent sx={{ '&:last-child': { pb: 2 } }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Typography variant="caption" color="text.secondary">
                      {u.update_date}{u.mentor_name ? ` · ${u.mentor_name}` : ''}
                    </Typography>
                    {canEdit && (
                      <Stack direction="row">
                        <IconButton size="small" onClick={() => setUpdateDialog({ open: true, update: u })}>
                          <EditIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => {
                          if (confirm('Delete this progress update?')) deleteUpdate.mutate(u.id);
                        }}>
                          <DeleteIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Stack>
                    )}
                  </Stack>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>{u.summary}</Typography>
                  {u.challenges && <Field label="Challenges" value={u.challenges} />}
                  {u.lessons_learned && <Field label="Lessons learned" value={u.lessons_learned} />}
                  {u.next_steps && <Field label="Next steps" value={u.next_steps} />}
                </CardContent>
              </Card>
            ))}
          </Stack>
        </CardContent>
      </Card>

      {/* Mentor Notes */}
      <Card>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Typography variant="h6" fontWeight={700}>Mentor Notes</Typography>
            {canEdit && (
              <Button size="small" variant="contained" startIcon={<AddIcon />} onClick={() => setNoteDialog({ open: true })}>
                Add Note
              </Button>
            )}
          </Stack>
          {loadingNotes && <LinearProgress />}
          {!loadingNotes && notes.length === 0 && (
            <Typography color="text.secondary" variant="body2">No notes recorded yet.</Typography>
          )}
          <Stack spacing={1}>
            {notes.map((n) => (
              <Box key={n.id} sx={{ py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                  <Typography variant="body2" sx={{ flex: 1, whiteSpace: 'pre-wrap' }}>{n.note}</Typography>
                  {canEdit && (
                    <Stack direction="row">
                      <IconButton size="small" onClick={() => setNoteDialog({ open: true, note: n })}>
                        <EditIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                      <IconButton size="small" color="error" onClick={() => {
                        if (confirm('Delete this note?')) deleteNote.mutate(n.id);
                      }}>
                        <DeleteIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Stack>
                  )}
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  {new Date(n.created_at).toLocaleDateString()}{n.mentor_name ? ` · ${n.mentor_name}` : ''}
                </Typography>
              </Box>
            ))}
          </Stack>
        </CardContent>
      </Card>

      {updateDialog.open && (
        <UpdateDialog
          update={updateDialog.update}
          saving={saveUpdate.isPending}
          onClose={() => setUpdateDialog({ open: false })}
          onSubmit={(values) => saveUpdate.mutate(
            { id: updateDialog.update?.id, participant: participantId, ...values },
            { onSuccess: () => setUpdateDialog({ open: false }) },
          )}
        />
      )}

      {noteDialog.open && (
        <NoteDialog
          note={noteDialog.note}
          saving={saveNote.isPending}
          onClose={() => setNoteDialog({ open: false })}
          onSubmit={(note) => saveNote.mutate(
            { id: noteDialog.note?.id, participant: participantId, note },
            { onSuccess: () => setNoteDialog({ open: false }) },
          )}
        />
      )}
    </Stack>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ mt: 1 }}>
      <Typography variant="caption" color="text.secondary" fontWeight={700}>{label}</Typography>
      <Typography variant="body2">{value}</Typography>
    </Box>
  );
}

function UpdateDialog({ update, onClose, onSubmit, saving }: {
  update?: ProgressUpdate;
  onClose: () => void;
  onSubmit: (v: UpdateForm) => void;
  saving: boolean;
}) {
  const { register, handleSubmit, formState: { errors } } = useForm<UpdateForm>({
    defaultValues: {
      summary: update?.summary ?? '',
      challenges: update?.challenges ?? '',
      lessons_learned: update?.lessons_learned ?? '',
      next_steps: update?.next_steps ?? '',
    },
  });
  const submit = handleSubmit((v) => onSubmit(v));

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{update ? 'Edit Progress Update' : 'Add Progress Update'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField label="Summary" size="small" fullWidth multiline rows={3}
            {...register('summary', { required: 'Required' })}
            error={!!errors.summary} helperText={errors.summary?.message} />
          <TextField label="Challenges" size="small" fullWidth multiline rows={2} {...register('challenges')} />
          <TextField label="Lessons learned" size="small" fullWidth multiline rows={2} {...register('lessons_learned')} />
          <TextField label="Next steps" size="small" fullWidth multiline rows={2} {...register('next_steps')} />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={submit} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
      </DialogActions>
    </Dialog>
  );
}

function NoteDialog({ note, onClose, onSubmit, saving }: {
  note?: MentorNote;
  onClose: () => void;
  onSubmit: (note: string) => void;
  saving: boolean;
}) {
  const { register, handleSubmit, formState: { errors } } = useForm<{ note: string }>({
    defaultValues: { note: note?.note ?? '' },
  });
  const submit = handleSubmit((v) => onSubmit(v.note));

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{note ? 'Edit Note' : 'Add Note'}</DialogTitle>
      <DialogContent>
        <TextField label="Note" size="small" fullWidth multiline rows={4} sx={{ mt: 1 }}
          {...register('note', { required: 'Required' })}
          error={!!errors.note} helperText={errors.note?.message} />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={submit} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
      </DialogActions>
    </Dialog>
  );
}
