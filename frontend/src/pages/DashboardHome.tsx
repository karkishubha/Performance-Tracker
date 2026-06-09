import { useAuth } from '../hooks/useAuth';
import { AdminDashboard } from '../dashboard/AdminDashboard';
import { MentorDashboard } from '../dashboard/MentorDashboard';
import { ParticipantDashboard } from '../dashboard/ParticipantDashboard';

export function DashboardHome() {
  const { user } = useAuth();

  if (user?.role === 'mentor') {
    return <MentorDashboard />;
  }

  if (user?.role === 'participant') {
    return <ParticipantDashboard />;
  }

  return <AdminDashboard />;
}
