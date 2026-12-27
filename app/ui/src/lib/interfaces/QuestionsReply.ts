import type { QuestionAnswers } from './QuestionAnswers.ts';

// Your answer to the questions Claude asked you: what you picked or typed for each
// question (answers; see QuestionAnswers), or else a reply of your own, which you wrote in
// the text box in place of answering them (reply). The page gives it in a QuestionsAnswer,
// and a question's step keeps it (see ToolStep).
export interface QuestionsReply {
  answers?: QuestionAnswers;
  reply?: string;
}
