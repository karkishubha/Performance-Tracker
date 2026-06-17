import { useState, useEffect, useRef } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Box, Avatar,
  CircularProgress, Alert, Tabs, Tab, Accordion, AccordionSummary, AccordionDetails,
  Typography, Card, CardContent, Stack, IconButton, MenuItem,
} from '@mui/material';
import { CloudUpload as CloudUploadIcon, ExpandMore as ExpandMoreIcon, Close as CloseIcon } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { api } from '../api/client';
import { useQueryClient } from '@tanstack/react-query';

type EditParticipantDialogProps = {
  open: boolean;
  onClose: () => void;
  participant: any;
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

function extractDefaults(p: any): ParticipantFormData {
  const defaults: ParticipantFormData = {
    first_name: p?.linked_user?.first_name ?? '',
    last_name: p?.linked_user?.last_name ?? '',
    email: p?.linked_user?.email ?? '',
    phone: p?.phone ?? '',
    age: p?.age != null ? String(p.age) : '',
    address: p?.address ?? '',
    short_intro: p?.short_intro ?? '',
    project_title: p?.project_title ?? '',
    project_title_label: p?.project_title_label ?? '',
    thematic_area: p?.thematic_area ?? '',
    organization_name: p?.organization_name ?? '',
    district: p?.district ?? '',
    municipality: p?.municipality ?? '',
    start_date: p?.start_date ?? '',
    program_year: p?.program_year != null ? String(p.program_year) : String(new Date().getFullYear()),
    current_status: p?.current_status ?? 'active',
  };

  for (const ind of INDICATORS) {
    const dateVal = p?.[`${ind.key}_current_date`] ?? '';
    defaults[`${ind.key}_current_status`] = p?.[`${ind.key}_current_status`] ?? '';
    defaults[`${ind.key}_current_date`] = dateVal ? dateVal.slice(0, 7) : '';
    defaults[`${ind.key}_goal`] = p?.[`${ind.key}_goal`] ?? '';
    for (const ms of MILESTONE_LABELS) {
      const msDateVal = p?.[`${ind.key}_${ms.key}_date`] ?? '';
      defaults[`${ind.key}_${ms.key}`] = p?.[`${ind.key}_${ms.key}`] ?? '';
      defaults[`${ind.key}_${ms.key}_date`] = msDateVal ? msDateVal.slice(0, 7) : '';
    }
  }
  for (const area of RESOURCE_AREAS) {
    defaults[`${area.key}_strength`] = p?.[`${area.key}_strength`] ?? '';
    defaults[`${area.key}_improvement`] = p?.[`${area.key}_improvement`] ?? '';
  }
  return defaults;
}

export function EditParticipantDialog({ open, onClose, participant }: EditParticipantDialogProps) {
  const [tab, setTab] = useState(0);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ParticipantFormData>({
    defaultValues: extractDefaults(participant),
  });

  useEffect(() => {
    if (participant && open) {
      reset(extractDefaults(participant));
      setPhotoPreview(participant.profile_photo || null);
      setPhotoFile(null);
      setError(null);
      setTab(0);
    }
  }, [participant, open, reset]);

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
    setError(null);
    setTab(0);
    onClose();
  };

  const onSubmit = async (data: ParticipantFormData) => {
    if (!participant?.id) return;
    setIsLoading(true);
    setError(null);
    try {
      const formData = new FormData();

      for (const [key, value] of Object.entries(data)) {
        if (key === 'password') continue; // never update password here
        if (value !== '' && value != null) {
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

      await api.patch(`/participants/${participant.id}/`, formData);

      queryClient.invalidateQueries({ queryKey: ['participant', participant.id] });
      queryClient.invalidateQueries({ queryKey: ['participants'] });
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
        } else {
          const firstKey = Object.keys(errData)[0];
          const firstVal = errData[firstKey];
          setError(`${firstKey}: ${Array.isArray(firstVal) ? firstVal[0] : firstVal}`);
        }
      } else {
        setError('Failed to update participant.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const currentPhoto = photoPreview || participant?.profile_photo || '';

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth scroll="paper">
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        Edit Participant
        <IconButton size="small" onClick={handleClose}><CloseIcon /></IconButton>
      </DialogTitle>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 3, borderBottom: 1, borderColor: 'divider' }}>
        <Tab label="Part 1: Profile & Goals" />
        <Tab label="Part 2: Resource Mapping" />
      </Tabs>

      <DialogContent sx={{ pt: 2, minHeight: 480 }}>
        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

        <Box component="form" id="edit-participant-form" onSubmit={handleSubmit(onSubmit)}>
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
                id="edit-photo-input"
              />
              <label htmlFor="edit-photo-input">
                <Avatar
                  src={currentPhoto}
                  sx={{
                    width: 120, height: 120, margin: '0 auto', mb: 1, cursor: 'pointer',
                    fontSize: '3rem', backgroundColor: currentPhoto ? 'transparent' : '#e0e0e0',
                    border: '3px dashed', borderColor: 'divider',
                  }}
                >
                  {currentPhoto ? '' : (participant?.linked_user?.first_name?.[0] ?? '') + (participant?.linked_user?.last_name?.[0] ?? '')}
                </Avatar>
              </label>
              <Button variant="outlined" component="label" startIcon={<CloudUploadIcon />} size="small">
                Change Photo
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
              <TextField label="Email" type="email" size="small" fullWidth
                {...register('email', { required: 'Required', pattern: { value: /@/, message: 'Must contain @' } })}
                error={!!errors.email} helperText={errors.email?.message} />
            </Box>
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, mb: 2 }}>
              <TextField label="Age" type="number" size="small" fullWidth {...register('age')} />
            </Box>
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
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, mb: 2 }}>
              <TextField label="Start Date" type="date" size="small" fullWidth
                slotProps={{ inputLabel: { shrink: true } }} {...register('start_date')} />
              <TextField label="Program Year" type="number" size="small" fullWidth
                slotProps={{ htmlInput: { min: 2020, max: 2100 } }}
                {...register('program_year', { required: 'Required' })}
                error={!!errors.program_year} helperText={errors.program_year?.message ?? 'Cohort year (e.g. 2026)'} />
            </Box>
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, mb: 3 }}>
              <TextField label="Participation Status" size="small" select fullWidth
                defaultValue={participant?.current_status ?? 'active'} {...register('current_status')}>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="paused">Paused</MenuItem>
                <MenuItem value="withdrawn">Withdrawn</MenuItem>
              </TextField>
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
        <Button type="submit" form="edit-participant-form" variant="contained" disabled={isLoading}>
          {isLoading ? <CircularProgress size={24} /> : 'Save Changes'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
