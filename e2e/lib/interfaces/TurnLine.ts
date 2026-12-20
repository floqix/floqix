// One line of a turn that claude's stand-in prints (see Turn in ../turn.ts): one of
// claude's messages, as claude prints it with --output-format stream-json but as an
// object, and when it comes, in milliseconds after the stand-in takes in the message it
// answers (see MockClaudeCli.turnsFrom in ui/src/components/claude-input/lib/).
export interface TurnLine {
  at: number;
  line: object;
}
