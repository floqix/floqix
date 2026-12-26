import type { QuestionOption } from './QuestionOption.ts';

// A question Claude asks you through Claude Code's AskUserQuestion tool, one of up to four
// in a call (see askedQuestions.main.ts): its header, a short name for it of 12
// characters at most, the question, its two to four options, and whether you may pick
// more than one (multiSelect). Every question also takes an answer of your own.
export interface AskedQuestion {
  header: string;
  question: string;
  options: QuestionOption[];
  multiSelect: boolean;
}
