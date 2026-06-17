// Shared API entity types (mirrors the Django REST serializers).

export type GoalStatus = 'not_started' | 'in_progress' | 'completed' | 'delayed';
export type GoalPriority = 'high' | 'medium' | 'low';
export type ActivityStatus = 'pending' | 'ongoing' | 'completed';
export type MilestoneStatus = 'pending' | 'achieved' | 'missed';

export type AchievementCategory =
  | 'award'
  | 'recognition'
  | 'funding'
  | 'partnership'
  | 'media_coverage'
  | 'training'
  | 'program_output'
  | 'community_impact'
  | 'other';

export interface Activity {
  id: string;
  goal: string;
  goal_title?: string;
  title: string;
  description: string;
  due_date: string | null;
  status: ActivityStatus;
  completion_percentage: number;
}

export interface Goal {
  id: string;
  participant: string;
  participant_name?: string;
  title: string;
  description: string;
  target_date: string | null;
  priority: GoalPriority;
  status: GoalStatus;
  progress_percentage: number;
  created_by?: string | null;
  created_by_name?: string;
  activities: Activity[];
}

export interface Achievement {
  id: string;
  participant: string;
  participant_name?: string;
  title: string;
  description: string;
  category: AchievementCategory;
  category_display?: string;
  achievement_date: string;
  evidence_document?: string | null;
}

export interface ProgressUpdate {
  id: string;
  participant: string;
  mentor?: string;
  mentor_name?: string;
  update_date: string;
  summary: string;
  challenges: string;
  lessons_learned: string;
  next_steps: string;
}

export interface MentorNote {
  id: string;
  participant: string;
  mentor?: string;
  mentor_name?: string;
  note: string;
  created_at: string;
}

export interface Milestone {
  id: string;
  participant: string;
  participant_name?: string;
  milestone_title: string;
  description: string;
  target_date: string | null;
  achieved_date: string | null;
  status: MilestoneStatus;
}

export interface AdminDashboardData {
  role: 'admin';
  year: number | null;
  available_years: number[];
  totals: {
    participants: number;
    active: number;
    attention: number;
    goals: number;
    goals_completed: number;
    achievements: number;
    progress_updates: number;
    mentor_notes: number;
  };
  goal_status: { name: string; value: number }[];
  achievement_categories: { name: string; value: number }[];
  participant_progress: { id: string; name: string; progress: number; status: string }[];
  attention_list: { id: string; name: string; progress: number; status: string }[];
}

export interface ParticipantDashboardData {
  role: 'participant';
  profile_id: string | null;
  project_title?: string;
  goal_progress?: number;
  goals_total?: number;
  goals_completed?: number;
  achievements?: number;
  milestones?: { id: string; title: string; status: MilestoneStatus; target_date: string | null }[];
}

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  completed: 'Completed',
  delayed: 'Delayed',
};

export const ACTIVITY_STATUS_LABELS: Record<ActivityStatus, string> = {
  pending: 'Pending',
  ongoing: 'Ongoing',
  completed: 'Completed',
};

export const MILESTONE_STATUS_LABELS: Record<MilestoneStatus, string> = {
  pending: 'Pending',
  achieved: 'Achieved',
  missed: 'Missed',
};

export const ACHIEVEMENT_CATEGORY_LABELS: Record<AchievementCategory, string> = {
  award: 'Award',
  recognition: 'Recognition',
  funding: 'Funding',
  partnership: 'Partnership',
  media_coverage: 'Media Coverage',
  training: 'Training',
  program_output: 'Program Output',
  community_impact: 'Community Impact',
  other: 'Other',
};
