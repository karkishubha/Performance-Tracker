import { useState } from 'react';
import { Alert, Box, Button, Card, CardContent, Container, Divider, Stack, TextField, Typography } from '@mui/material';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

type LoginForm = {
  email: string;
  password: string;
};

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, setValue, formState: { isSubmitting } } = useForm<LoginForm>({
    defaultValues: {
      email: 'accountabliltylabnepal@org',
      password: 'Aln@2026',
    },
  });

  const onSubmit = async (values: LoginForm) => {
    try {
      setError(null);
      await login(values);
      navigate('/', { replace: true });
    } catch {
      setError('Unable to sign in. Please check your credentials.');
    }
  };

  const fillDemoCredentials = (email: string, password: string) => {
    setError(null);
    setValue('email', email, { shouldValidate: true, shouldDirty: true });
    setValue('password', password, { shouldValidate: true, shouldDirty: true });
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: 'radial-gradient(circle at top left, rgba(0,87,163,0.18), transparent 30%), linear-gradient(180deg, #F8F9FA 0%, #EEF4F9 100%)',
        px: 2,
      }}
    >
      <Container maxWidth="sm">
        <Card sx={{ overflow: 'hidden' }}>
          <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
            <Typography variant="overline" color="primary">
              Accountability Lab Nepal
            </Typography>
            <Typography variant="h4" sx={{ mt: 1, mb: 1 }}>
              Performance Tracking System
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 4 }}>
              Sign in to manage participants, mentoring support, goals, achievements, and program reporting.
            </Typography>
            {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}
            <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'grid', gap: 2 }}>
              <TextField label="Email" type="email" fullWidth {...register('email', { required: true })} />
              <TextField label="Password" type="password" fullWidth {...register('password', { required: true })} />
              <Button type="submit" size="large" variant="contained" disabled={isSubmitting}>
                {isSubmitting ? 'Signing in…' : 'Sign in'}
              </Button>
            </Box>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 2 }}>
              <Button variant="outlined" onClick={() => fillDemoCredentials('accountabliltylabnepal@org', 'Aln@2026')}>
                Use Admin Login
              </Button>
            </Stack>
            <Divider sx={{ my: 3 }} />
            <Typography variant="body2" color="text.secondary">
              Participants sign in with the personal email and password generated for them by the admin when their
              profile was created.
            </Typography>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
