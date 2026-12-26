// A tool's input or answer that was too big to keep: how big it was (size), with an
// input's short text fields, such as a file's path, so the chat can still name the step.
export interface CutPayload {
  [field: string]: unknown;
  cut: true;
  size: number;
}
