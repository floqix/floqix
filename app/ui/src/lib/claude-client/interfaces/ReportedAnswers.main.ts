// Your answers to the questions Claude asked you, by each question's text, as claude reports
// them beside the call's result (see ToolUseResult), read with care, as nothing promises
// their types.
export interface ReportedAnswers {
  [question: string]: unknown;
}
