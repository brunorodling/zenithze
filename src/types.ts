export interface User {
  id: number;
  email: string;
  name: string;
  level: string;
  xp: number;
  daily_goal: number;
  main_objective: string;
  created_at?: string;
}

export interface Mission {
  id: number;
  user_id: number;
  task_name: string;
  planned_duration: number;
  actual_duration: number;
  distractions: number;
  completed: boolean | number;
  xp_earned: number;
  created_at: string;
}

export interface Badge {
  id: number;
  user_id: number;
  badge_type: string;
  earned_at: string;
}
