// One line of a turn that the mock claude prints (see Turn in ../turn.ts): one of
// claude's messages, as claude prints it with --output-format stream-json but as an
// object, and when it comes, in milliseconds after the mock takes in the message it
// answers (see MockScriptFile in app/ui/src/components/claude-input/lib/). One that comes once
// the app has answered one request of claude's, whatever else the turn waits on, has that
// request's ID (after).
export interface TurnLine {
  at: number;
  line: object;
  after?: string;
}
