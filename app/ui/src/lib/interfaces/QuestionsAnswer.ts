import type { QuestionsReply } from './QuestionsReply.ts';

// Your answer to the questions Claude asks in its request with claude's ID requestId, in
// the run with the ID runId: what you picked or typed for each question, by the
// question's text (answers), the labels of several picks joined with ", "; or else a
// reply of your own, which you wrote in the text box in place of answering them (reply;
// see QuestionsReply).
export interface QuestionsAnswer extends QuestionsReply {
  runId: string;
  requestId: string;
}
