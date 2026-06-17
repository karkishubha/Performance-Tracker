import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, Box, Button, Card, CardContent, CircularProgress, MenuItem, Stack, TextField, Typography } from '@mui/material';
import PictureAsPdfRoundedIcon from '@mui/icons-material/PictureAsPdfRounded';
import TableChartRoundedIcon from '@mui/icons-material/TableChartRounded';
import { api } from '../api/client';
import { SectionHeader } from '../components/SectionHeader';
import { useAuth } from '../hooks/useAuth';

type ParticipantOption = {
  id: string;
  project_title: string;
  linked_user?: { full_name?: string; first_name?: string; last_name?: string };
};

async function downloadFile(url: string, filename: string) {
  const response = await api.get(url, { responseType: 'blob' });
  const blobUrl = window.URL.createObjectURL(response.data as Blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
}

function nameFor(p: ParticipantOption) {
  return p.linked_user?.full_name
    || `${p.linked_user?.first_name ?? ''} ${p.linked_user?.last_name ?? ''}`.trim()
    || p.project_title;
}

export function ReportsPage() {
  const { user } = useAuth();
  const isParticipant = user?.role === 'participant';
  const [participantId, setParticipantId] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { data: participants = [] } = useQuery({
    queryKey: ['participants'],
    queryFn: async () => {
      const res = await api.get<{ results?: ParticipantOption[] } | ParticipantOption[]>('/participants/');
      return Array.isArray(res.data) ? res.data : res.data.results ?? [];
    },
  });

  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    setError(null);
    try {
      await fn();
    } catch {
      setError('Could not generate the report. Please try again.');
    } finally {
      setBusy(null);
    }
  };

  // ── Participant view: only their own report ──
  if (isParticipant) {
    const own = participants[0];
    return (
      <Stack spacing={3}>
        <SectionHeader title="My Report" subtitle="Download a PDF summary of your goals, progress, and achievements." />
        {error && <Alert severity="error" onClose={() => setError(null)}>{error}</Alert>}
        <Card sx={{ maxWidth: 480 }}>
          <CardContent>
            <Typography variant="h6">My Progress Report</Typography>
            <Typography color="text.secondary" sx={{ my: 1.5 }}>
              Includes your details, goals, progress updates, mentor notes, and achievements.
            </Typography>
            <Button
              variant="contained" startIcon={busy === 'pdf' ? <CircularProgress size={18} /> : <PictureAsPdfRoundedIcon />}
              disabled={!own || busy === 'pdf'}
              onClick={() => own && run('pdf', () => downloadFile(
                `/reports/participant/${own.id}/?export=pdf`,
                'my-progress-report.pdf',
              ))}
            >
              Download My Report (PDF)
            </Button>
          </CardContent>
        </Card>
      </Stack>
    );
  }

  // ── Admin / mentor view ──
  return (
    <Stack spacing={3}>
      <SectionHeader title="Reports" subtitle="Generate participant and program reports in PDF or Excel format." />
      {error && <Alert severity="error" onClose={() => setError(null)}>{error}</Alert>}

      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' } }}>
        <Card>
          <CardContent>
            <Typography variant="h6">Participant Report</Typography>
            <Typography color="text.secondary" sx={{ my: 1.5 }}>
              Participant details, goals, progress updates, mentor notes, and achievements.
            </Typography>
            <TextField
              select fullWidth size="small" label="Select participant" value={participantId}
              onChange={(e) => setParticipantId(e.target.value)} sx={{ mb: 2 }}
            >
              {participants.length === 0 && <MenuItem value="" disabled>No participants available</MenuItem>}
              {participants.map((p) => (
                <MenuItem key={p.id} value={p.id}>{nameFor(p)}</MenuItem>
              ))}
            </TextField>
            <Button
              variant="contained" startIcon={busy === 'pdf' ? <CircularProgress size={18} /> : <PictureAsPdfRoundedIcon />}
              disabled={!participantId || busy === 'pdf'}
              onClick={() => run('pdf', () => downloadFile(
                `/reports/participant/${participantId}/?export=pdf`,
                'participant-report.pdf',
              ))}
            >
              Download PDF
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6">Program Report</Typography>
            <Typography color="text.secondary" sx={{ my: 1.5 }}>
              Total participants, active count, total goals, and total achievements.
            </Typography>
            <Button
              variant="contained" color="secondary"
              startIcon={busy === 'xlsx' ? <CircularProgress size={18} /> : <TableChartRoundedIcon />}
              disabled={busy === 'xlsx'}
              onClick={() => run('xlsx', () => downloadFile(
                '/reports/program/?export=xlsx',
                'program-report.xlsx',
              ))}
            >
              Download Excel
            </Button>
          </CardContent>
        </Card>
      </Box>
    </Stack>
  );
}
