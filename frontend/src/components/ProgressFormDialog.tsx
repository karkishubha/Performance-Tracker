import { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Box, Alert, CircularProgress } from '@mui/material';
import { useForm } from 'react-hook-form';
import { api } from '../api/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';

type ProgressFormDialogProps = {
  open: boolean;
  onClose: () => void;
  participantId: string;
  participantName: string;
};

type ProgressFormData = {
  form_title: string;
  goal_setting_title: string;
  goal_setting_content: string;
  resource_mapping_title: string;
  resource_mapping_content: string;
};

export function ProgressFormDialog({ open, onClose, participantId, participantName }: ProgressFormDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProgressFormData>({
    defaultValues: {
      form_title: 'Progress Tracking Form',
      goal_setting_title: 'Goal Setting',
      goal_setting_content: '',
      resource_mapping_title: 'Resource Mapping',
      resource_mapping_content: '',
    },
  });

  const onSubmit = async (data: ProgressFormData) => {
    setIsLoading(true);
    setError(null);
    try {
      await api.post('/participants/progress-forms/', {
        participant: participantId,
        ...data,
      });
      
      queryClient.invalidateQueries({ queryKey: ['progress-forms'] });
      reset();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to save progress form');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Progress Tracking - {participantName}</DialogTitle>
      <DialogContent sx={{ pt: 2 }}>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        
        <Box component="form" sx={{ display: 'grid', gap: 2.5 }}>
          {/* Form Title */}
          <TextField
            label="Form Title"
            size="small"
            fullWidth
            placeholder="Progress Tracking Form"
            {...register('form_title')}
          />

          {/* Goal Setting Section */}
          <Box sx={{ borderLeft: '4px solid #0057A3', pl: 2 }}>
            <TextField
              label="Goal Setting - Section Title"
              size="small"
              fullWidth
              placeholder="Goal Setting"
              {...register('goal_setting_title')}
            />
            <TextField
              label="Goal Setting - Content"
              size="small"
              fullWidth
              multiline
              rows={4}
              placeholder="Enter goal setting details..."
              sx={{ mt: 1 }}
              {...register('goal_setting_content', { required: true })}
            />
          </Box>

          {/* Resource Mapping Section */}
          <Box sx={{ borderLeft: '4px solid #00A3A3', pl: 2 }}>
            <TextField
              label="Resource Mapping - Section Title"
              size="small"
              fullWidth
              placeholder="Resource Mapping"
              {...register('resource_mapping_title')}
            />
            <TextField
              label="Resource Mapping - Content"
              size="small"
              fullWidth
              multiline
              rows={4}
              placeholder="Enter resource mapping details..."
              sx={{ mt: 1 }}
              {...register('resource_mapping_content', { required: true })}
            />
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit(onSubmit)} variant="contained" disabled={isLoading}>
          {isLoading ? <CircularProgress size={24} /> : 'Save Form'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
