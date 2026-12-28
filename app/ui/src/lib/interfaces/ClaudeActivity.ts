// What a session's claude is doing, which isn't saved, as only the claude that runs now
// knows it (see Tab): whether it works on a turn (working), whether a command or subagent
// it started works on in the background once that turn has ended (hasBackgroundWork), and
// whether it waits on you to allow or deny something before it goes on (asking).
export interface ClaudeActivity {
  working?: boolean;
  hasBackgroundWork?: boolean;
  asking?: boolean;
}
