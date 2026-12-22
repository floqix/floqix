// One of the options of a question Claude asks you (see AskedQuestion): its label, what
// picking it means (description), and, when Claude gives one, what to show beside the
// options while it's picked (preview), such as a mockup or a piece of code.
export interface QuestionOption {
  label: string;
  description: string;
  preview?: string;
}
