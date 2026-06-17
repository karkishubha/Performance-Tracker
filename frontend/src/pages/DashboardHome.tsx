import { useAuth } from '../hooks/useAuth';
import { AdminDashboard } from '../dashboard/AdminDashboard';
import { ParticipantDashboard } from '../dashboard/ParticipantDashboard';

export function DashboardHome() {
  const { user } = useAuth();

  if (user?.role === 'participant') {
    return <ParticipantDashboard />;
  }

  // Admins and mentors share the same program-wide overview.
  return <AdminDashboard />;
}
