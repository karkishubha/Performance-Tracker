import { Card, CardContent, Stack, Typography } from '@mui/material';

export function StatCard({ label, value, helper }: { label: string; value: string | number; helper?: string }) {
  return (
    <Card>
      <CardContent>
        <Stack spacing={0.5}>
          <Typography variant="overline" color="text.secondary">
            {label}
          </Typography>
          <Typography variant="h4">{value}</Typography>
          {helper ? <Typography variant="body2" color="text.secondary">{helper}</Typography> : null}
        </Stack>
      </CardContent>
    </Card>
  );
}
