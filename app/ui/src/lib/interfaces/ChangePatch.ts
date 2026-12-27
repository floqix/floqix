// A change's lines as a unified diff's hunks (patch), and whether the app compared Claude's
// version with the file (compared), which says how to read them: what the chat needs to
// draw a change (see ChangeLines), such as a ProposedChange.
export interface ChangePatch {
  patch: string;
  compared: boolean;
}
