// What of a chat's waits for the session's turn to run (see ConcurrencyManager): your
// message (MessageWaits), or your answer to what Claude asked (AnswerWaits), as ClaudeInput
// works it out and the text box shows it, whose button stops what waits.
export abstract class WhatWaits {
  // What the text box's button says it does, for screen readers, as it stops what waits,
  // while Claude's turn is stopping (stopping) or not.
  abstract stopLabel(stopping: boolean): string;

  // What the button says as it stops Claude's turn.
  static turnStopLabel(stopping: boolean) {
    return stopping ? 'Stopping turn' : 'Stop turn';
  }
}
