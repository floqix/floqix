import type { ToolStep } from '../../../../../../../../../lib/bridge.ts';
import type { JsonObject } from '../../../../../../../../../lib/interfaces/JsonObject.ts';

// A question Claude asked, as its call's step keeps it, for what the conversation shows
// once it's over: its header and its text.
type AskedText = { header: string; question: string };

// A call of Claude's that asked you questions, as the chat shows it once it's over (see
// AnsweredQuestions): the questions it asked, as its step keeps them (see
// AskedQuestions.stepInput in askedQuestions.main.ts), and how it went, in words.
export class QuestionCall {
  // The questions the call (step) asked, each with its header and text, as its input has
  // them; none when it holds none, as a conversation saved by an older app may.
  static questionsOf(step: ToolStep): AskedText[] {
    const questions = step.input.questions;
    if (!Array.isArray(questions)) return [];
    return questions.flatMap((each) => {
      if (!each || typeof each !== 'object') return [];
      // A question as the step keeps it, saved or from the main process, whose fields are
      // each checked before use.
      const { header, question } = each as JsonObject;
      return typeof question === 'string' ? [{ header: typeof header === 'string' ? header : '', question }] : [];
    });
  }

  // Whether you answered the call's questions (step): it ended well, rather than as you
  // skipped them, stopped Claude or claude failed it.
  static isAnswered(step: ToolStep) {
    return step.status === 'done';
  }

  // How the call's questions (step) went, in words: "Answered 3 questions", or "Skipped 3
  // questions".
  static summaryOf(step: ToolStep) {
    const count = QuestionCall.questionsOf(step).length;
    const what = count === 1 ? '1 question' : `${count} questions`;
    return `${QuestionCall.isAnswered(step) ? 'Answered' : 'Skipped'} ${what}`;
  }
}
