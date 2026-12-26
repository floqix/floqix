// One message a mock claude prints as it answers (see MockClaudeCli in
// mockClaudeCli.main.ts): line, the message as claude prints it with --output-format
// stream-json, a line of JSON; and at, when it prints it, in milliseconds after it takes in
// the message it answers. after, which few have, is the ID of one of claude's requests to the
// app: the message then comes once the app has answered that one, whatever else the turn waits
// on, as what a subagent does once you've allowed what it asked, while another's request waits.
export interface MockMessage {
  at: number;
  line: string;
  after?: string;
}
