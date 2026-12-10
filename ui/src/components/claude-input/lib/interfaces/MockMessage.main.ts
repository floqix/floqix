// One message a mock claude prints as it answers (see MockClaudeCli in
// mockClaudeCli.main.ts): line, the message as claude prints it with --output-format
// stream-json, a line of JSON; and at, when it prints it, in milliseconds after it takes in
// the message it answers.
export interface MockMessage {
  at: number;
  line: string;
}
