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
      email: 'admin@test.com',
      password: 'Admin@123456',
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
              <Button variant="outlined" onClick={() => fillDemoCredentials('admin@test.com', 'Admin@123456')}>
                Use Admin Demo
              </Button>
              <Button variant="outlined" onClick={() => fillDemoCredentials('mentor@test.com', 'Mentor@123456')}>
                Use Mentor Demo
              </Button>
              <Button variant="outlined" onClick={() => fillDemoCredentials('participant@test.com', 'Participant@123456')}>
                Use Participant Demo
              </Button>
            </Stack>
            <Divider sx={{ my: 3 }} />
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Demo credentials for local testing
            </Typography>
            <Stack spacing={1.25} sx={{ bgcolor: 'rgba(0,87,163,0.04)', borderRadius: 2, p: 2 }}>
              <Typography variant="body2">
                Admin: admin@test.com / Admin@123456
              </Typography>
              <Typography variant="body2">
                Mentor: mentor@test.com / Mentor@123456
              </Typography>
              <Typography variant="body2">
                Participant: participant@test.com / Participant@123456
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
