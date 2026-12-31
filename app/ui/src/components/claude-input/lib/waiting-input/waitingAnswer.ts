import { WaitingInput } from './waitingInput';

// Your answer to what Claude asked, waiting for the session's turn, in the middle of
// Claude's turn, so stopping stops that turn.
export class WaitingAnswer extends WaitingInput {
  stopLabel(stopping: boolean) {
    return WaitingInput.turnStopLabel(stopping);
  }
}
