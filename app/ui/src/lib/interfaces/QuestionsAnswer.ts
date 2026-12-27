import type { QuestionAnswers } from './QuestionAnswers.ts';
import type { RequestAnswer } from './RequestAnswer.ts';

// Your answer to the questions Claude asks in its request with claude's ID requestId, in
// the run with the ID runId: what you picked or typed for each question, by the
// question's text (answers), the labels of several picks joined with ", "; or else a
// reply of your own, which you wrote in the text box in place of answering them (reply).
export interface QuestionsAnswer extends RequestAnswer {
  answers?: QuestionAnswers;
  reply?: string;
}
