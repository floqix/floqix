// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what an entry in a turn of a session's conversation is (see TurnEntry), one of a
// fixed set: something that was said (SaidKind), a note Claude wrote on the way to its answer
// (NoteKind), or a call of a tool (CallKind). Each is a class that extends this one, and
// TurnEntryKinds has them all.
export abstract class TurnEntryKind {
  // How many characters of an entry's text Claude is given, when it asks for at most most: all
  // of those, but for a kind that's given less.
  kept(most: number) {
    return most;
  }
}
