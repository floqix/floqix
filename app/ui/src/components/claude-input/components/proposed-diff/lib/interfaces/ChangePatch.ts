// What the lines of a change that Claude asks to make are worked out from (see ProposedChange): its
// unified diff's hunks (patch), and whether it was compared with the file (compared), when they're
// lines of Claude's version of it instead.
export interface ChangePatch {
  patch: string;
  compared: boolean;
}
