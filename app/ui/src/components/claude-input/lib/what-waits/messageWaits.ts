import { WhatWaits } from './whatWaits';

// A message you sent waits for the session's turn: stopping takes it back into the text box.
export class MessageWaits extends WhatWaits {
  stopLabel() {
    return 'Stop waiting';
  }
}
