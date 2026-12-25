export type QuestionType = 'multiple_choice' | 'true_false' | 'short_answer';
export type AttemptMode = 'practice' | 'exam';

export type User = { id: string; email: string; displayName: string; createdAt: string };
export type Session = { user: User; accessToken: string; expiresIn: number };

export type Chapter = {
  id: number;
  slug: string;
  title: string;
  semester: 1 | 2;
  orderIndex: number;
  description: string;
  questionCount: number;
};

export type Exam = {
  slug: string;
  title: string;
  description: string;
  semester: 1 | 2 | null;
  chapterSlugs: string[];
  mcCount: number;
  tfCount: number;
  saCount: number;
  questionCount: number;
  durationMin: number;
};

export type AnswerResponse = { index: number } | { values: (boolean | null)[] } | { text: string };
export type CorrectAnswer = { index: number } | { values: boolean[] } | { accepted: string[] };

export type AttemptQuestion = {
  id: number;
  type: QuestionType;
  difficulty: number;
  content: string;
  options: string[] | null;
  maxPoints: number;
  response: AnswerResponse | null;
  result: {
    isCorrect: boolean;
    points: number;
    correctAnswer: CorrectAnswer;
    solutionSteps: string[];
  } | null;
};

export type Attempt = {
  id: string;
  mode: AttemptMode;
  chapter: { slug: string; title: string } | null;
  exam: { slug: string; title: string } | null;
  startedAt: string;
  submittedAt: string | null;
  durationSec: number | null;
  deadline: string | null;
  serverNow: string;
  timeSpentSec: number | null;
  score: number | null;
  correctCount: number | null;
  totalCount: number;
  questions: AttemptQuestion[];
};

export type AttemptSummary = {
  id: string;
  mode: AttemptMode;
  chapterTitle: string | null;
  chapterSlug: string | null;
  examTitle: string | null;
  examSlug: string | null;
  startedAt: string;
  submittedAt: string | null;
  durationSec: number | null;
  score: number | null;
  correctCount: number | null;
  totalCount: number;
};

export type ProgressSummary = {
  submittedAttempts: number;
  averageScore: number | null;
  examAverageScore: number | null;
  bestScore: number | null;
  answeredQuestions: number;
  accuracy: number | null;
  byChapter: { slug: string; title: string; semester: number; attempts: number; averageScore: number | null }[];
  frequentlyWrong: {
    questionId: number;
    type: QuestionType;
    content: string;
    chapterTitle: string;
    chapterSlug: string;
    wrongCount: number;
    totalCount: number;
    lastAnsweredAt: string;
  }[];
};

export type CreateAttemptBody =
  | { mode: 'practice'; source?: 'chapter' | 'mistakes'; chapterSlug?: string; questionCount?: number }
  | { mode: 'exam'; examSlug?: string; chapterSlug?: string; questionCount?: number; durationMin?: number };
