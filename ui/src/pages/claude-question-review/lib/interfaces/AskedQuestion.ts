import type { QuestionOption } from './QuestionOption.ts';

// A question Claude asks you through Claude Code's AskUserQuestion tool, as claude sends
// it, one of up to four in a call: a short header for its chip, 12 characters at most,
// the question, its two to four options, and whether you may pick more than one
// (multiSelect). Every question also takes an answer of your own, typed as Other.
export interface AskedQuestion {
  header: string;
  question: string;
  options: QuestionOption[];
  multiSelect: boolean;
}
