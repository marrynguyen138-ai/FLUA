
export enum UserRole {
  ADMIN = 'ADMIN',
  STUDENT = 'STUDENT'
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE'
}

export interface DailyHistory {
  day: number;
  date: string; // ISO Date string
  score: number;
  reflection: string;
  behaviors: string[]; // List of committed behaviors
}

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  gender?: Gender;
  currentDay: number;
  totalScore: number;
  completedDays: number[];
  inventory: string[]; // Collected quotes
  history: DailyHistory[]; // Detailed history for export/reporting
}

export interface QuizQuestion {
  id: number;
  day: number;
  question: string;
  options: string[];
  correctAnswerIndex: number; // 0-based index
}

export interface DayData {
  day: number;
  questions: QuizQuestion[];
  quote: string;
}

export interface GameState {
  currentStep: 'QUIZ' | 'CHECKLIST' | 'REFLECTION' | 'REWARD';
  quizScore: number;
  reflectionScore: number;
  lives: number;
  combo: number;
}

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    message?: string;
}
