// The state of a session, which its indicator shows (see StatusIndicator), one of a fixed
// set, each a class that extends this one: Claude waits on you to allow or deny something,
// or to answer its questions (AskingState); the session waits its turn to run
// (WaitingState); Claude works in it, or something it started works on in the background of
// its answer (WorkingState); its latest answer is an error, whether you've opened it or not
// (FailedState); its latest answer is one you haven't opened (UnreadState); or there's
// nothing new in it, its answer read or none yet (ReadState). SessionStates has each, and
// finds which a session is in. Node runs it too, for the main process and the tests, and
// finds our files by their paths, with .ts.
export abstract class SessionState {
  // Its name, such as asking.
  abstract readonly text: string;
  // What Claude is doing in a session in this state, in words, as its indicator shows it,
  // such as Needs your input (see SessionWords).
  abstract readonly words: string;
}
