// What you sent a session, waiting for its turn to run (see ConcurrencyManager): your
// message (WaitingMessage), or your answer to what Claude asked (WaitingAnswer), as
// ClaudeInput works it out and the text box shows it, whose button stops what waits.
export abstract class WaitingInput {
  // What the text box's button says it does, for screen readers, as it stops what waits,
  // while Claude's turn is stopping (stopping) or not.
  abstract stopLabel(stopping: boolean): string;

  // What the button says as it stops Claude's turn.
  static turnStopLabel(stopping: boolean) {
    return stopping ? 'Stopping turn' : 'Stop turn';
  }
}
