// One of the options of a question Claude asks you (see AskedQuestion): its label, what
// picking it means (description), and, when claude sends one, a preview of it, such as a
// mockup or a piece of code, as plain text for a box in mono (preview).
export interface QuestionOption {
  label: string;
  description: string;
  preview?: string;
}
