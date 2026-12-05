import { INITIAL_ATTEMPTS, INITIAL_QUESTIONS, INITIAL_SUBMISSIONS } from '../data/initialData';
import { QuizAttempt, QuizQuestion, StudentProfile, StudentSubmission } from '../types';

const KEYS = {
  student: 'vinh6_tin5_student_profile_v1',
  questions: 'vinh6_tin5_questions_v1',
  submissions: 'vinh6_tin5_submissions_v1',
  attempts: 'vinh6_tin5_attempts_v1',
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadStudentProfile(): StudentProfile | null {
  if (typeof window === 'undefined') return null;
  const parsed = safeParse<StudentProfile | null>(localStorage.getItem(KEYS.student), null);
  if (parsed && parsed.name && parsed.className) return parsed;
  return null;
}

export function saveStudentProfile(profile: StudentProfile | null): void {
  if (typeof window === 'undefined') return;
  if (!profile) {
    localStorage.removeItem(KEYS.student);
  } else {
    localStorage.setItem(KEYS.student, JSON.stringify(profile));
  }
}

export function loadQuestions(): QuizQuestion[] {
  if (typeof window === 'undefined') return INITIAL_QUESTIONS;
  const stored = safeParse<QuizQuestion[] | null>(localStorage.getItem(KEYS.questions), null);
  return stored && Array.isArray(stored) && stored.length > 0 ? stored : INITIAL_QUESTIONS;
}

export function saveQuestions(questions: QuizQuestion[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEYS.questions, JSON.stringify(questions));
}

export function loadSubmissions(): StudentSubmission[] {
  if (typeof window === 'undefined') return INITIAL_SUBMISSIONS;
  const stored = safeParse<StudentSubmission[] | null>(localStorage.getItem(KEYS.submissions), null);
  return stored && Array.isArray(stored) ? stored : INITIAL_SUBMISSIONS;
}

export function saveSubmissions(submissions: StudentSubmission[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(KEYS.submissions, JSON.stringify(submissions));
  } catch {
    // Nếu tệp DataURL quá dung lượng localStorage, lưu phiên bản không kèm chuỗi nhị phân lớn
    const compact = submissions.map((s) =>
      s.fileDataUrl && s.fileDataUrl.length > 250000
        ? { ...s, fileDataUrl: undefined }
        : s
    );
    localStorage.setItem(KEYS.submissions, JSON.stringify(compact));
  }
}

export function loadAttempts(): QuizAttempt[] {
  if (typeof window === 'undefined') return INITIAL_ATTEMPTS;
  const stored = safeParse<QuizAttempt[] | null>(localStorage.getItem(KEYS.attempts), null);
  return stored && Array.isArray(stored) ? stored : INITIAL_ATTEMPTS;
}

export function saveAttempts(attempts: QuizAttempt[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEYS.attempts, JSON.stringify(attempts));
}

export function resetAllDemoData(): {
  questions: QuizQuestion[];
  submissions: StudentSubmission[];
  attempts: QuizAttempt[];
} {
  saveQuestions(INITIAL_QUESTIONS);
  saveSubmissions(INITIAL_SUBMISSIONS);
  saveAttempts(INITIAL_ATTEMPTS);
  return {
    questions: INITIAL_QUESTIONS,
    submissions: INITIAL_SUBMISSIONS,
    attempts: INITIAL_ATTEMPTS,
  };
}
