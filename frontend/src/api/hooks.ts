import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './client';
import type {
  Achievement,
  Activity,
  AdminDashboardData,
  Goal,
  MentorNote,
  Milestone,
  ParticipantDashboardData,
  ProgressUpdate,
} from './types';

type Paginated<T> = { results?: T[] } | T[];

function unwrap<T>(payload: Paginated<T>): T[] {
  return Array.isArray(payload) ? payload : payload.results ?? [];
}

async function fetchList<T>(url: string): Promise<T[]> {
  const res = await api.get<Paginated<T>>(url);
  return unwrap<T>(res.data);
}

// ───────────────────────── Dashboard ─────────────────────────

export function useDashboard(year?: string) {
  return useQuery({
    queryKey: ['dashboard', year ?? 'all'],
    queryFn: async () => {
      const url = year && year !== 'all' ? `/dashboard/?year=${year}` : '/dashboard/';
      const res = await api.get<AdminDashboardData | ParticipantDashboardData>(url);
      return res.data;
    },
  });
}

// ───────────────────────── Goals ─────────────────────────

export function useGoals(participantId: string | undefined) {
  return useQuery({
    queryKey: ['goals', participantId],
    queryFn: () => fetchList<Goal>(`/goals/?participant=${participantId}`),
    enabled: Boolean(participantId),
  });
}

export function useSaveGoal(participantId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<Goal> & { id?: string }) => {
      const { id, ...body } = payload;
      if (id) {
        const res = await api.patch<Goal>(`/goals/${id}/`, body);
        return res.data;
      }
      const res = await api.post<Goal>('/goals/', body);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['goals', participantId] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useDeleteGoal(participantId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/goals/${id}/`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['goals', participantId] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

// ───────────────────────── Activities ─────────────────────────

export function useSaveActivity(participantId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<Activity> & { id?: string }) => {
      const { id, ...body } = payload;
      if (id) {
        const res = await api.patch<Activity>(`/activities/${id}/`, body);
        return res.data;
      }
      const res = await api.post<Activity>('/activities/', body);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['goals', participantId] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useDeleteActivity(participantId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/activities/${id}/`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['goals', participantId] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

// ───────────────────────── Achievements ─────────────────────────

export function useAchievements(participantId: string | undefined) {
  return useQuery({
    queryKey: ['achievements', participantId],
    queryFn: () => fetchList<Achievement>(`/achievements/?participant=${participantId}`),
    enabled: Boolean(participantId),
  });
}

export function useSaveAchievement(participantId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<Achievement> & { id?: string }) => {
      const { id, ...body } = payload;
      if (id) {
        const res = await api.patch<Achievement>(`/achievements/${id}/`, body);
        return res.data;
      }
      const res = await api.post<Achievement>('/achievements/', body);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['achievements', participantId] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useDeleteAchievement(participantId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/achievements/${id}/`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['achievements', participantId] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

// ───────────────────────── Milestones ─────────────────────────

export function useMilestones(participantId: string | undefined) {
  return useQuery({
    queryKey: ['milestones', participantId],
    queryFn: () => fetchList<Milestone>(`/milestones/?participant=${participantId}`),
    enabled: Boolean(participantId),
  });
}

export function useSaveMilestone(participantId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<Milestone> & { id?: string }) => {
      const { id, ...body } = payload;
      if (id) {
        const res = await api.patch<Milestone>(`/milestones/${id}/`, body);
        return res.data;
      }
      const res = await api.post<Milestone>('/milestones/', body);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['milestones', participantId] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useDeleteMilestone(participantId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/milestones/${id}/`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['milestones', participantId] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

// ───────────────────────── Mentor documentation ─────────────────────────

export function useProgressUpdates(participantId: string | undefined) {
  return useQuery({
    queryKey: ['progress-updates', participantId],
    queryFn: () => fetchList<ProgressUpdate>(`/mentoring/progress/?participant=${participantId}`),
    enabled: Boolean(participantId),
  });
}

export function useSaveProgressUpdate(participantId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<ProgressUpdate> & { id?: string }) => {
      const { id, ...body } = payload;
      if (id) {
        const res = await api.patch<ProgressUpdate>(`/mentoring/progress/${id}/`, body);
        return res.data;
      }
      const res = await api.post<ProgressUpdate>('/mentoring/progress/', body);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['progress-updates', participantId] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useDeleteProgressUpdate(participantId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/mentoring/progress/${id}/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['progress-updates', participantId] }),
  });
}

export function useMentorNotes(participantId: string | undefined) {
  return useQuery({
    queryKey: ['mentor-notes', participantId],
    queryFn: () => fetchList<MentorNote>(`/mentoring/notes/?participant=${participantId}`),
    enabled: Boolean(participantId),
  });
}

export function useSaveMentorNote(participantId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<MentorNote> & { id?: string }) => {
      const { id, ...body } = payload;
      if (id) {
        const res = await api.patch<MentorNote>(`/mentoring/notes/${id}/`, body);
        return res.data;
      }
      const res = await api.post<MentorNote>('/mentoring/notes/', body);
      return res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mentor-notes', participantId] }),
  });
}

export function useDeleteMentorNote(participantId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/mentoring/notes/${id}/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mentor-notes', participantId] }),
  });
}
