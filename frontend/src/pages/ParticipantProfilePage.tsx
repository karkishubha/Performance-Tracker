import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import {
  Box, Card, CardContent, Chip, Stack, Typography, Avatar, Button,
  Table, TableBody, TableCell, TableHead, TableRow, Divider, CircularProgress,
} from '@mui/material';
import { Edit as EditIcon } from '@mui/icons-material';
import { api } from '../api/client';
import { SectionHeader } from '../components/SectionHeader';
import { EditParticipantDialog } from '../components/EditParticipantDialog';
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

function formatDateText(date: string | null | undefined, text: string | null | undefined) {
  const parts: string[] = [];
  if (date) parts.push(date);
  if (text) parts.push(text);
  return parts.join(' — ') || '—';
}

export function ParticipantProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [editOpen, setEditOpen] = useState(false);
  const canEdit = user?.role === 'admin' || user?.role === 'mentor';

  const participantQuery = useQuery({
    queryKey: ['participant', id],
    queryFn: async () => {
      const response = await api.get<any>(`/participants/${id}/`);
      return response.data;
    },
    enabled: Boolean(id),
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
        <SectionHeader title="Participant Profile" subtitle="Detailed view of progress, goal setting, and resource mapping." />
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
              <Stack direction="row" spacing={1} sx={{ mt: 1.5, flexWrap: 'wrap', gap: 1 }}>
                <Chip label={p.current_status} color={p.current_status === 'active' ? 'success' : 'default'} size="small" />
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

      {/* Edit Dialog */}
      <EditParticipantDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        participant={p}
      />
    </Stack>
  );
}
