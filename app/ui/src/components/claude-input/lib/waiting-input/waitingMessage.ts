import { WaitingInput } from './waitingInput';

// A message you sent, waiting for the session's turn: stopping takes it back into the text
// box.
export class WaitingMessage extends WaitingInput {
  stopLabel() {
    return 'Stop waiting';
  }
}
