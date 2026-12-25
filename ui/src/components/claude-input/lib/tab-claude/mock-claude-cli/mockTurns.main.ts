// Runs in the main process (see the top of main.ts): the turns a mock claude answers its
// messages with (see MockClaudeCli in mockClaudeCli.main.ts), one for each message, in
// order. It needs nothing of Electron's, so the tests beside it can load it.
import type { MockMessage } from '../interfaces/MockMessage.main.ts';

export class MockTurns {
  private readonly turns: MockMessage[][];
  // How many turns have been handed out so far.
  private handedOut = 0;

  // turns, a list of at least one.
  constructor(turns: MockMessage[][]) {
    this.turns = turns;
  }

  // The turn for the next message: the next in order, and once they've all been handed
  // out, the last again.
  next() {
    const turn = this.turns[Math.min(this.handedOut, this.turns.length - 1)];
    this.handedOut += 1;
    return turn;
  }
}
