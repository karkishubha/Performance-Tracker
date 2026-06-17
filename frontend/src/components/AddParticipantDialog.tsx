import { useState, useRef } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Box, Avatar,
  CircularProgress, Alert, Tabs, Tab, Accordion, AccordionSummary, AccordionDetails,
  Typography, Card, CardContent, Stack, IconButton,
} from '@mui/material';
import { CloudUpload as CloudUploadIcon, ExpandMore as ExpandMoreIcon, Close as CloseIcon } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { api } from '../api/client';
import { useQueryClient } from '@tanstack/react-query';

type AddParticipantDialogProps = {
  open: boolean;
  onClose: () => void;
};

const INDICATORS = [
  { key: 'idea_development', label: 'Idea Development' },
  { key: 'networking', label: 'Networking' },
  { key: 'program_development', label: 'Program Development' },
  { key: 'funding', label: 'Funding' },
] as const;

const RESOURCE_AREAS = [
  { key: 'knowledge', label: 'Knowledge' },
  { key: 'resource', label: 'Resource' },
  { key: 'operations', label: 'Operations' },
  { key: 'people_network', label: 'People/Network' },
  { key: 'skills', label: 'Skills' },
  { key: 'commitments', label: 'Commitments' },
] as const;

const MILESTONE_LABELS = [
  { key: 'milestone_1', label: 'Milestone 1 (March)' },
  { key: 'milestone_2', label: 'Milestone 2 (April-June)' },
  { key: 'milestone_3', label: 'Milestone 3 (July-Sep)' },
  { key: 'milestone_4', label: 'Milestone 4 (Oct-Dec)' },
] as const;

type ParticipantFormData = Record<string, string>;

function buildDefaults(): ParticipantFormData {
  const defaults: ParticipantFormData = {
    first_name: '', last_name: '', phone: '',
    age: '', address: '', short_intro: '', project_title: '',
    project_title_label: '', thematic_area: '', organization_name: '',
    district: '', municipality: '', start_date: new Date().toISOString().split('T')[0],
    program_year: String(new Date().getFullYear()),
  };
  for (const ind of INDICATORS) {
    defaults[`${ind.key}_current_status`] = '';
    defaults[`${ind.key}_current_date`] = '';
    defaults[`${ind.key}_goal`] = '';
    for (const ms of MILESTONE_LABELS) {
      defaults[`${ind.key}_${ms.key}`] = '';
      defaults[`${ind.key}_${ms.key}_date`] = '';
    }
  }
  for (const area of RESOURCE_AREAS) {
    defaults[`${area.key}_strength`] = '';
    defaults[`${area.key}_improvement`] = '';
  }
  return defaults;
}

export function AddParticipantDialog({ open, onClose }: AddParticipantDialogProps) {
  const [tab, setTab] = useState(0);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ParticipantFormData>({
    defaultValues: buildDefaults(),
  });

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Photo must be less than 5 MB.');
      return;
    }
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPhotoPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleClose = () => {
    reset(buildDefaults());
    setPhotoFile(null);
    setPhotoPreview(null);
    setError(null);
    setTab(0);
    onClose();
  };

  const onSubmit = async (data: ParticipantFormData) => {
    setIsLoading(true);
    setError(null);
    try {
      const formData = new FormData();

      // All text fields
      for (const [key, value] of Object.entries(data)) {
        if (value !== '' && value != null) {
          // Convert month inputs (YYYY-MM) to first-of-month date (YYYY-MM-01)
          if (key.endsWith('_date') && value && !value.includes('-', 5)) {
            formData.append(key, `${value}-01`);
          } else {
            formData.append(key, value);
          }
        }
      }

      if (photoFile) {
        formData.append('profile_photo', photoFile);
      }

      await api.post('/participants/', formData);

      queryClient.invalidateQueries({ queryKey: ['participants'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      handleClose();
    } catch (err: any) {
      const errData = err.response?.data;
      if (errData) {
        if (typeof errData === 'string') {
          setError(errData);
        } else if (errData.email) {
          setError(Array.isArray(errData.email) ? errData.email[0] : errData.email);
        } else if (errData.detail) {
          setError(errData.detail);
        } else if (errData.non_field_errors) {
          setError(Array.isArray(errData.non_field_errors) ? errData.non_field_errors[0] : errData.non_field_errors);
        } else {
          // Collect first error message
          const firstKey = Object.keys(errData)[0];
          const firstVal = errData[firstKey];
          setError(`${firstKey}: ${Array.isArray(firstVal) ? firstVal[0] : firstVal}`);
        }
      } else {
        setError('Failed to add participant.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth scroll="paper">
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        Add New Participant
        <IconButton size="small" onClick={handleClose}><CloseIcon /></IconButton>
      </DialogTitle>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 3, borderBottom: 1, borderColor: 'divider' }}>
        <Tab label="Part 1: Profile & Goals" />
        <Tab label="Part 2: Resource Mapping" />
      </Tabs>

      <DialogContent sx={{ pt: 2, minHeight: 480 }}>
        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

        <Box component="form" id="add-participant-form" onSubmit={handleSubmit(onSubmit)}>
          {/* ───── TAB 1: Profile & Goals ───── */}
          <Box sx={{ display: tab === 0 ? 'block' : 'none' }}>
            {/* Photo Upload */}
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                style={{ display: 'none' }}
                id="add-photo-input"
              />
              <label htmlFor="add-photo-input">
                <Avatar
                  src={photoPreview || ''}
                  sx={{
                    width: 120, height: 120, margin: '0 auto', mb: 1, cursor: 'pointer',
                    fontSize: '3rem', backgroundColor: photoPreview ? 'transparent' : '#e0e0e0',
                    border: '3px dashed', borderColor: 'divider',
                  }}
                >
                  {photoPreview ? '' : '📷'}
                </Avatar>
              </label>
              <Button variant="outlined" component="label" startIcon={<CloudUploadIcon />} size="small">
                Upload Photo
                <input hidden type="file" accept="image/*" onChange={handlePhotoChange} />
              </Button>
              <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 0.5 }}>
                Max 5 MB
              </Typography>
            </Box>

            {/* Personal Info */}
            <Typography variant="subtitle2" color="primary" sx={{ mb: 1.5, fontWeight: 700 }}>
              Personal Information
            </Typography>
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, mb: 2 }}>
              <TextField label="First Name" size="small" fullWidth
                {...register('first_name', { required: 'Required' })}
                error={!!errors.first_name} helperText={errors.first_name?.message} />
              <TextField label="Last Name" size="small" fullWidth
                {...register('last_name', { required: 'Required' })}
                error={!!errors.last_name} helperText={errors.last_name?.message} />
            </Box>
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, mb: 2 }}>
              <TextField label="Phone" size="small" fullWidth
                {...register('phone', { pattern: { value: /^\d{10}$/, message: 'Must be exactly 10 digits' } })}
                error={!!errors.phone} helperText={errors.phone?.message} />
              <TextField label="Age" type="number" size="small" fullWidth {...register('age')} />
            </Box>
            <Alert severity="info" sx={{ mb: 2 }}>
              A login email and password will be generated automatically from the participant's name. You can view them anytime on the participant's profile page.
            </Alert>
            <TextField label="Address" size="small" fullWidth multiline rows={2} sx={{ mb: 2 }}
              {...register('address')} />
            <TextField label="Short Intro" size="small" fullWidth multiline rows={3} sx={{ mb: 3 }}
              placeholder="Brief introduction about the participant" {...register('short_intro')} />

            {/* Project Info */}
            <Typography variant="subtitle2" color="primary" sx={{ mb: 1.5, fontWeight: 700 }}>
              Project Information
            </Typography>
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, mb: 2 }}>
              <TextField label="Project Title" size="small" fullWidth
                {...register('project_title', { required: 'Required' })}
                error={!!errors.project_title} helperText={errors.project_title?.message} />
              <TextField label="Project Title Label" size="small" fullWidth
                placeholder='e.g. "Queer Youth in Policy Making"'
                {...register('project_title_label')} />
            </Box>
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, mb: 2 }}>
              <TextField label="Organization Name" size="small" fullWidth
                {...register('organization_name', { required: 'Required' })}
                error={!!errors.organization_name} helperText={errors.organization_name?.message} />
              <TextField label="Thematic Area" size="small" fullWidth
                placeholder="E.g., Technology, Health, Agriculture"
                {...register('thematic_area')} />
            </Box>
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, mb: 2 }}>
              <TextField label="District" size="small" fullWidth {...register('district')} />
              <TextField label="Municipality" size="small" fullWidth {...register('municipality')} />
            </Box>
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, mb: 3 }}>
              <TextField label="Start Date" type="date" size="small" fullWidth
                slotProps={{ inputLabel: { shrink: true } }} {...register('start_date')} />
              <TextField label="Program Year" type="number" size="small" fullWidth
                slotProps={{ htmlInput: { min: 2020, max: 2100 } }}
                {...register('program_year', { required: 'Required' })}
                error={!!errors.program_year} helperText={errors.program_year?.message ?? 'Cohort year (e.g. 2026)'} />
            </Box>

            {/* Goal Setting */}
            <Typography variant="subtitle2" color="primary" sx={{ mb: 1.5, fontWeight: 700 }}>
              Goal Setting
            </Typography>
            {INDICATORS.map((ind) => (
              <Accordion key={ind.key} disableGutters sx={{ mb: 1, '&:before': { display: 'none' } }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography fontWeight={600}>{ind.label}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Stack spacing={2}>
                    {/* Current Status */}
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>Current Status</Typography>
                      <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: '180px 1fr', mt: 0.5 }}>
                        <TextField type="month" size="small" fullWidth
                          slotProps={{ inputLabel: { shrink: true } }}
                          label="Date" {...register(`${ind.key}_current_date`)} />
                        <TextField size="small" fullWidth multiline rows={2}
                          label="Status" {...register(`${ind.key}_current_status`)} />
                      </Box>
                    </Box>

                    {/* Milestones */}
                    {MILESTONE_LABELS.map((ms) => (
                      <Box key={ms.key}>
                        <Typography variant="caption" color="text.secondary" fontWeight={600}>{ms.label}</Typography>
                        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: '180px 1fr', mt: 0.5 }}>
                          <TextField type="month" size="small" fullWidth
                            slotProps={{ inputLabel: { shrink: true } }}
                            label="Date" {...register(`${ind.key}_${ms.key}_date`)} />
                          <TextField size="small" fullWidth multiline rows={2}
                            label="Description" {...register(`${ind.key}_${ms.key}`)} />
                        </Box>
                      </Box>
                    ))}

                    {/* Goal */}
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>Goal</Typography>
                      <TextField size="small" fullWidth multiline rows={2} sx={{ mt: 0.5 }}
                        label="Goal" {...register(`${ind.key}_goal`)} />
                    </Box>
                  </Stack>
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>

          {/* ───── TAB 2: Resource Mapping ───── */}
          <Box sx={{ display: tab === 1 ? 'block' : 'none' }}>
            <Typography variant="subtitle2" color="primary" sx={{ mb: 2, fontWeight: 700 }}>
              Resource Mappings
            </Typography>
            <Stack spacing={2}>
              {RESOURCE_AREAS.map((area) => (
                <Card key={area.key} variant="outlined">
                  <CardContent>
                    <Typography fontWeight={600} sx={{ mb: 1.5 }}>{area.label}</Typography>
                    <TextField label="Strength" size="small" fullWidth multiline rows={2} sx={{ mb: 2 }}
                      {...register(`${area.key}_strength`)} />
                    <TextField label="Areas of Improvement" size="small" fullWidth multiline rows={2}
                      {...register(`${area.key}_improvement`)} />
                  </CardContent>
                </Card>
              ))}
            </Stack>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} disabled={isLoading}>Cancel</Button>
        <Button type="submit" form="add-participant-form" variant="contained" disabled={isLoading}>
          {isLoading ? <CircularProgress size={24} /> : 'Add Participant'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
