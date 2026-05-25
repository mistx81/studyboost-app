export type TaskType = "homework" | "exam" | "project";
export type PriorityType = "low" | "medium" | "high";

export interface Task {
  id: string;
  title: string;
  subject: string;
  type: TaskType;
  dueDate: string;
  priority: PriorityType;
  isCompleted: boolean;
  notes?: string;
}

export interface Note {
  id: string;
  title: string;
  subject: string;
  content: string;
  summary?: string;
  quiz?: QuizQuestion[];
  createdAt: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answerIndex: number;
  explanation?: string;
}

export interface ScheduleItem {
  id: string;
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, etc.
  subject: string;
  startTime: string; // "HH:MM"
  endTime: string; // "HH:MM"
  topic?: string;
}

export interface StudySessionLog {
  id: string;
  subject: string;
  durationMinutes: number;
  date: string; // "YYYY-MM-DD"
  focusRating: number; // 1 to 5 stars
  notes?: string;
}

export interface WeeklyGoal {
  subject: string;
  targetHours: number;
}
