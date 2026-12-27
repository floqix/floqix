// Your answers to the questions Claude asked you (see AskedQuestion): what you picked or
// typed for each question, by the question's text, the labels of several picks joined
// with ", ".
export interface QuestionAnswers {
  [question: string]: string;
}
