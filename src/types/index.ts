export type ProductCategory = 'Word' | 'PowerPoint (PPT)' | 'Scratch' | 'Paint';

export interface StudentProfile {
  name: string;
  className: string;
}

export interface QuizTopic {
  id: string;
  orderLabel: string;
  title: string;
  subtitle: string;
  accentColor: 'sky' | 'orange' | 'emerald' | 'amber' | 'indigo';
}

export interface QuizQuestion {
  id: string;
  topicId: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  studentName: string;
  className: string;
  topicId: string;
  topicTitle: string;
  score: number; // Thang điểm 10
  correctCount: number;
  totalQuestions: number;
  durationSeconds: number;
  completedAt: string;
}

export interface StudentSubmission {
  id: string;
  studentName: string;
  className: string;
  title: string;
  category: ProductCategory;
  description: string;
  submissionMode: 'file' | 'link';
  fileName?: string;
  fileDataUrl?: string;
  externalUrl?: string;
  thumbnailUrl?: string;
  hearts: number;
  likedByCurrentSession?: boolean;
  approved: boolean;
  teacherStars?: number; // 1 - 5 sao
  teacherComment?: string;
  createdAt: string;
}
