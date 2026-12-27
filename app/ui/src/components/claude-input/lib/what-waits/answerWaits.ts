import { WhatWaits } from './whatWaits';

// Your answer to what Claude asked waits for the session's turn, in the middle of Claude's
// turn, so stopping stops that turn.
export class AnswerWaits extends WhatWaits {
  stopLabel(stopping: boolean) {
    return WhatWaits.turnStopLabel(stopping);
  }
}
