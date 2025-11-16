export enum Role {
  Student = 'student',
  Educator = 'educator',
  HRAdmin = 'hr',
}

export interface User {
  id: string;
  name: string;
  role: Role;
  isVerified?: boolean;
  skills?: string[]; // Corresponds to subject IDs
}

export interface Subject {
  id: string;
  name: string;
  description: string;
  cost_per_hour: number;
}

export enum SessionStatus {
  Pending = 'pending',
  Confirmed = 'confirmed',
  Completed = 'completed',
  Rescheduled = 'rescheduled',
}

export interface Session {
  id: string;
  studentId: string;
  educatorId: string;
  subjectId: string;
  sessionTime: string;
  status: SessionStatus;
  rating?: number;
  feedback?: string;
  studentMarks?: number;
}

export interface SubjectFeedback {
  id: string;
  studentId: string;
  subjectId: string;
  rating: number;
  comment: string;
}