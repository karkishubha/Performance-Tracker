import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import {
  Box, Card, CardContent, Chip, Stack, Typography, Avatar, Button, Tab, Tabs,
  Table, TableBody, TableCell, TableHead, TableRow, CircularProgress, MenuItem, TextField, IconButton,
} from '@mui/material';
import { Edit as EditIcon, ContentCopy as ContentCopyIcon, CheckCircle as CheckCircleIcon, VpnKey as VpnKeyIcon } from '@mui/icons-material';
import { api } from '../api/client';
import { SectionHeader } from '../components/SectionHeader';
import { EditParticipantDialog } from '../components/EditParticipantDialog';
import { GoalsSection } from '../components/GoalsSection';
import { AchievementsSection } from '../components/AchievementsSection';
import { MentorDocsSection } from '../components/MentorDocsSection';
import { MilestonesSection } from '../components/MilestonesSection';
import { useAuth } from '../hooks/useAuth';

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

const MILESTONE_KEYS = ['milestone_1', 'milestone_2', 'milestone_3', 'milestone_4'] as const;

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'paused', label: 'Paused' },
  { value: 'withdrawn', label: 'Withdrawn' },
] as const;

const STATUS_COLOR: Record<string, 'success' | 'info' | 'warning' | 'error' | 'default'> = {
  active: 'success',
  completed: 'info',
  paused: 'warning',
  withdrawn: 'error',
};

function formatDateText(date: string | null | undefined, text: string | null | undefined) {
  const parts: string[] = [];
  if (date) parts.push(date);
  if (text) parts.push(text);
  return parts.join(' — ') || '—';
}

export function ParticipantProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const [tab, setTab] = useState(0);
  const canEdit = user?.role === 'admin' || user?.role === 'mentor';

  const participantQuery = useQuery({
    queryKey: ['participant', id],
    queryFn: async () => {
      const response = await api.get<any>(`/participants/${id}/`);
      return response.data;
    },
    enabled: Boolean(id),
  });

  const statusMutation = useMutation({
    mutationFn: (current_status: string) => api.patch(`/participants/${id}/`, { current_status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['participant', id] });
      queryClient.invalidateQueries({ queryKey: ['participants'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const p = participantQuery.data;

  if (participantQuery.isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!p) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography variant="h6" color="text.secondary">Participant not found.</Typography>
      </Box>
    );
  }

  const fullName = p.linked_user?.full_name ?? `${p.linked_user?.first_name ?? ''} ${p.linked_user?.last_name ?? ''}`.trim();
  const initials = (p.linked_user?.first_name?.[0] ?? '') + (p.linked_user?.last_name?.[0] ?? '');

  return (
    <Stack spacing={3}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        <SectionHeader title="Participant Profile" subtitle="Detailed view of progress, goals, mentoring, and achievements." />
        {canEdit && (
          <Button variant="outlined" startIcon={<EditIcon />} onClick={() => setEditOpen(true)}>
            Edit
          </Button>
        )}
      </Stack>

      {/* ── Header Card ── */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' }, alignItems: { md: 'flex-start' } }}>
            <Avatar
              src={p.profile_photo || ''}
              sx={{ width: 120, height: 120, fontSize: '2.5rem', backgroundColor: '#0057A3', flexShrink: 0 }}
            >
              {p.profile_photo ? '' : initials}
            </Avatar>

            <Box sx={{ flex: 1 }}>
              <Typography variant="h5" fontWeight={700}>{fullName}</Typography>
              {p.project_title_label && (
                <Typography variant="body2" color="secondary" fontWeight={600} sx={{ mt: 0.5 }}>
                  {p.project_title_label}
                </Typography>
              )}
              <Stack direction="row" spacing={1} sx={{ mt: 1.5, flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
                {canEdit ? (
                  <TextField
                    select size="small" label="Status" value={p.current_status}
                    onChange={(e) => statusMutation.mutate(e.target.value)}
                    disabled={statusMutation.isPending}
                    sx={{ minWidth: 140 }}
                  >
                    {STATUS_OPTIONS.map((s) => <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>)}
                  </TextField>
                ) : (
                  <Chip label={p.current_status} color={STATUS_COLOR[p.current_status] ?? 'default'} size="small" />
                )}
                <Chip label={p.linked_user?.email} variant="outlined" size="small" />
                {p.phone && <Chip label={`📞 ${p.phone}`} variant="outlined" size="small" />}
                {p.age && <Chip label={`Age: ${p.age}`} variant="outlined" size="small" />}
              </Stack>

              {p.address && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                  📍 {p.address}
                </Typography>
              )}
              {p.short_intro && (
                <Typography variant="body2" sx={{ mt: 1, fontStyle: 'italic', color: 'text.secondary' }}>
                  {p.short_intro}
                </Typography>
              )}
              {p.overall_goal && (
                <Box sx={{ mt: 1.5 }}>
                  <Typography variant="overline" color="text.secondary">Overall Goal</Typography>
                  <Typography variant="body2">{p.overall_goal}</Typography>
                </Box>
              )}
            </Box>

            <Box sx={{ minWidth: 200, flexShrink: 0 }}>
              <Card variant="outlined" sx={{ bgcolor: 'rgba(0,87,163,0.04)' }}>
                <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
                  <Typography variant="overline" color="text.secondary">Project</Typography>
                  <Typography fontWeight={700}>{p.project_title}</Typography>
                  {p.organization_name && (
                    <Typography variant="body2" color="text.secondary">{p.organization_name}</Typography>
                  )}
                  {p.thematic_area && (
                    <Chip label={p.thematic_area} size="small" sx={{ mt: 1 }} />
                  )}
                </CardContent>
              </Card>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* ── Login Credentials (admin/mentor only) ── */}
      {canEdit && (
        <Card>
          <CardContent>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
              <VpnKeyIcon color="action" />
              <Typography variant="h6" fontWeight={700}>Participant Login</Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Credentials this participant uses to sign in. Share them with the participant.
            </Typography>
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, maxWidth: 640 }}>
              <CredentialRow label="Email" value={p.linked_user?.email ?? ''} />
              <CredentialRow label="Password" value={p.login_password ?? ''} />
            </Box>
          </CardContent>
        </Card>
      )}

      {/* ── Tabs ── */}
      <Card>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider', px: 1 }}>
          <Tab label="Overview" />
          <Tab label="Goals & Activities" />
          <Tab label="Achievements" />
          <Tab label="Mentor Documentation" />
          <Tab label="Milestones" />
        </Tabs>
      </Card>

      {tab === 0 && <OverviewTab p={p} />}
      {tab === 1 && id && <GoalsSection participantId={id} canEdit={canEdit} />}
      {tab === 2 && id && <AchievementsSection participantId={id} canEdit={canEdit} />}
      {tab === 3 && id && <MentorDocsSection participantId={id} canEdit={canEdit} />}
      {tab === 4 && id && <MilestonesSection participantId={id} canEdit={canEdit} />}

      {/* Edit Dialog */}
      <EditParticipantDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        participant={p}
      />
    </Stack>
  );
}

function CredentialRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <TextField label={label} value={value || '—'} size="small" fullWidth slotProps={{ input: { readOnly: true } }} />
      <IconButton onClick={copy} color={copied ? 'success' : 'default'} title="Copy" disabled={!value}>
        {copied ? <CheckCircleIcon /> : <ContentCopyIcon />}
      </IconButton>
    </Box>
  );
}

function OverviewTab({ p }: { p: any }) {
  return (
    <Stack spacing={3}>
      {/* ── Goal Setting Table ── */}
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
            Goal Setting
          </Typography>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 900 }}>
              <TableHead>
                <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                  <TableCell sx={{ fontWeight: 700, minWidth: 160 }}>Indicator</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Current Status</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Milestone 1</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Milestone 2</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Milestone 3</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Milestone 4</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Goal</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {INDICATORS.map((ind) => (
                  <TableRow key={ind.key}>
                    <TableCell sx={{ fontWeight: 600 }}>{ind.label}</TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDateText(p[`${ind.key}_current_date`], p[`${ind.key}_current_status`])}
                      </Typography>
                    </TableCell>
                    {MILESTONE_KEYS.map((mk) => (
                      <TableCell key={mk}>
                        <Typography variant="body2">
                          {formatDateText(p[`${ind.key}_${mk}_date`], p[`${ind.key}_${mk}`])}
                        </Typography>
                      </TableCell>
                    ))}
                    <TableCell>
                      <Typography variant="body2">{p[`${ind.key}_goal`] || '—'}</Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </CardContent>
      </Card>

      {/* ── Resource Mapping Table ── */}
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
            Resource Mapping
          </Typography>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                  <TableCell sx={{ fontWeight: 700, width: 60 }}>S.N.</TableCell>
                  <TableCell sx={{ fontWeight: 700, width: 160 }}>Areas</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Strengths</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Areas of Improvement</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {RESOURCE_AREAS.map((area, idx) => (
                  <TableRow key={area.key}>
                    <TableCell>{idx + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{area.label}</TableCell>
                    <TableCell>
                      <Typography variant="body2">{p[`${area.key}_strength`] || '—'}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{p[`${area.key}_improvement`] || '—'}</Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </CardContent>
      </Card>
    </Stack>
  );
}
