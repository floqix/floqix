// Something that happens in a tab's runs, as the main process tells the page, by its kind
// (type), each an interface of its own that extends this one:
// - 'step': a step Claude takes in a run, as it takes it and each time it changes
//   (StepRunEvent).
// - 'answer': an answer from a run (AnswerRunEvent).
// - 'permissions': what Claude waits on you to allow or deny in a run, the oldest first,
//   each time that changes: as claude asks, and as each is answered, or dropped because
//   claude no longer needs it, such as when you stop Claude (PermissionsRunEvent).
// - 'run': a run the main process still has, for a chat that's starting over to take it
//   up (see 'claude:replay-runs'), or one the chat is to take up as its run working now: a
//   turn the chat's claude started by itself, as when a command it ran in the
//   background ends, or a message that waited for such a turn, as claude starts on it
//   (RunRunEvent).
// - 'background': a subagent or command in the background of an answer the chat has
//   had, which works on after it (BackgroundRunEvent).
// - 'busy': whether the tab's claude has work under way, each time that changes, and for
//   a chat taking up its runs (BusyRunEvent).
// - 'replayed': all the main process has of the tab's runs has been told
//   (ReplayedRunEvent).
// - 'artifact': something Claude made, as it reported it (ArtifactRunEvent).
// The page has a handler for each kind (see RunEventHandlers in
// claude-input/lib/run-events/).
export interface RunEvent {
  type: string;
}
