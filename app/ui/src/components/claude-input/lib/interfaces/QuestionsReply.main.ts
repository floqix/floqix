// Your answer to Claude's questions, as the page gives it (see QuestionsAnswer) and as claude
// reports it beside the call's result (see AskedQuestions): what you picked or typed for each
// question, by its text (answers), or the reply you wrote in place of answering them (reply).
export interface QuestionsReply {
  answers?: Record<string, string>;
  reply?: string;
}
