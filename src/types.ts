export interface SlidePage {
  pageNumber: number;
  text: string;
}

export interface CourseMaterial {
  id: string;
  name: string;
  courseCode?: string;
  pageCount: number;
  sizeFormatted: string;
  uploadedAt: string;
  slides?: SlidePage[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  citation?: string; // e.g. "Slide 12" or "Slide 14, Unit 3"
  slideNumber?: number;
  sourceDoc?: string;
  userQuestion?: string;
  isDetailed?: boolean;
}

export interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  answerIndex?: number;
  correctIndex: number;
  difficulty?: 'easy' | 'medium' | 'hard';
  explanation: string;
  citation?: string;
  slideReference: string;
}

export interface QuizAttemptItem {
  questionId: string;
  topic: string;
  question: string;
  selectedOption: string;
  correctOption: string;
  isCorrect: boolean;
  slideReference: string;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  timestamp: string;
  score: number;
  total: number;
  percentage?: number;
  items: QuizAttemptItem[];
}

export interface WeakTopic {
  id: string;
  topicName: string;
  courseCode?: string;
  totalQuestions: number;
  correctQuestions: number;
  accuracy: number; // 0 to 100
  lastReviewed: string;
  recommendedReviewSlide?: string;
}

export interface RootCauseItem {
  topic: string;
  courseCode?: string;
  accuracy: number; // 0 to 100
  whyFailed: string;
  misconception: string;
  suggestedSlideFix: string;
}

export interface StudyStep {
  order: number;
  durationMinutes: number; // e.g. 20, 25, 15
  title: string;
  description: string;
  slideRange: string;
  courseCode?: string;
}

export interface CoachAnalysis {
  overallSummary?: string;
  rootCauses: RootCauseItem[];
  next60MinPlan: StudyStep[];
}

export interface StudyPlan {
  nextTopic: string;
  courseCode?: string;
  reason: string;
  suggestedActions: string[];
  focusSlides: string[];
  estimatedMinutes?: number;
}

export type DeadlineType = 'assignment' | 'quiz' | 'exam' | 'lab';

export interface DeepDiveResource {
  title: string;
  reason: string;
  url: string;
}

export interface DeadlineItem {
  id: string;
  title: string;
  courseCode?: string;
  dueDate: string | null; // ISO 8601 string (e.g. "2026-08-19") or null
  type: DeadlineType;
  sourceCitation: string; // e.g. "[Slide 3]" or "Slide 22"
}

export type ActiveTab = 'ask' | 'quiz' | 'weak-topics' | 'deadlines';

