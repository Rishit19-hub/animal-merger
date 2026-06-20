// Shared application types.

export type TaskStatus = "pending" | "active" | "completed" | "abandoned";

export interface Profile {
  id: string;
  display_name: string | null;
  apples: number;
  created_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  name: string;
  planned_minutes: number;
  actual_minutes: number | null;
  status: TaskStatus;
  apples_earned: number;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
}

export interface Pet {
  user_id: string;
  name: string;
  last_fed_at: string | null;
  mood: string;
}

// Cat animation states. `idle` is the resting state; the others are
// transient reactions triggered by interactions or session completion.
export type CatAnimation =
  | "idle"
  | "happy"
  | "purr"
  | "jump"
  | "eat"
  | "play";

// Break durations offered by the break system (minutes).
export const BREAK_OPTIONS = [5, 10, 15] as const;
export type BreakDuration = (typeof BREAK_OPTIONS)[number];

// Quick "add time" amounts offered during a study session (minutes).
export const ADD_TIME_OPTIONS = [5, 10, 15] as const;

// Preset study durations offered when creating a task (minutes).
export const DURATION_PRESETS = [30, 60, 90, 120] as const;
