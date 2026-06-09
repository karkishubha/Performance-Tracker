import { Box, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import PictureAsPdfRoundedIcon from '@mui/icons-material/PictureAsPdfRounded';
import TableChartRoundedIcon from '@mui/icons-material/TableChartRounded';
import { SectionHeader } from '../components/SectionHeader';

export function ReportsPage() {
  return (
    <Stack spacing={3}>
      <SectionHeader title="Reports" subtitle="Generate participant and program reports in PDF or Excel format." />
      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' } }}>
        <Box>
          <Card>
            <CardContent>
              <Typography variant="h6">Participant Report</Typography>
              <Typography color="text.secondary" sx={{ my: 1.5 }}>
                Includes participant details, goals, activities, progress updates, mentor notes, and achievements.
              </Typography>
              <Stack direction="row" spacing={1.5}>
                <Button variant="contained" startIcon={<PictureAsPdfRoundedIcon />} href="http://localhost:8000/api/reports/participant/00000000-0000-0000-0000-000000000000/?format=pdf">
                  Download PDF
                </Button>
                <Button variant="outlined">Preview</Button>
              </Stack>
            </CardContent>
          </Card>
        </Box>
        <Box>
          <Card>
            <CardContent>
              <Typography variant="h6">Program Report</Typography>
              <Typography color="text.secondary" sx={{ my: 1.5 }}>
                Summarises total participants, completion rates, progress statistics, and achievements.
              </Typography>
              <Stack direction="row" spacing={1.5}>
                <Button variant="contained" color="secondary" startIcon={<TableChartRoundedIcon />} href="http://localhost:8000/api/reports/program/?format=xlsx">
                  Download Excel
                </Button>
                <Button variant="outlined">Preview</Button>
              </Stack>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Stack>
  );
}
