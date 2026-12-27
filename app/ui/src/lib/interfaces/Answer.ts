import type { AnswerContent } from './AnswerContent.ts';

// An answer, as the main process tells the page: what claude answered, with the answer's
// ID (id), when claude started on it and when it came (startedAt and at, Date.now()
// times), and whether the run ends with it (final).
export interface Answer extends AnswerContent {
  id: string;
  startedAt: number;
  at: number;
  final: boolean;
}
