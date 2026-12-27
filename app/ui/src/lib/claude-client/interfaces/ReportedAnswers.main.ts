// Your answers to the questions Claude asked you, as claude reports them beside the call's
// result (see ToolUseResult): each by its question's text, unknown until the code that reads
// it has checked what it is (see AskedQuestions.answered).
export interface ReportedAnswers {
  [question: string]: unknown;
}
