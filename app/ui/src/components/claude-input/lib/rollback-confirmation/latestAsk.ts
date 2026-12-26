import { useState } from 'react';
import { IdSource } from '../../../../lib/idSource.ts';

// Which of several asks, made one after another and each answered later, is the latest,
// so that the answer to an earlier one, which can come after a later one was made, goes
// nowhere: as RollbackConfirmation drops what the main process says of a rollback you asked for,
// closed and asked for again.
export class LatestAsk {
  // Where each new ask's id comes from.
  private readonly ids = new IdSource();
  // The latest ask's id, or none before the first.
  private latest: number | undefined;

  // One for the component that calls it, made once for it.
  static useLatestAsk() {
    const [asks] = useState(() => new LatestAsk());
    return asks;
  }

  // Makes a new ask, the latest from now on, and gives it, for isLatest.
  newAsk() {
    this.latest = this.ids.newId();
    return this.latest;
  }

  // Whether ask, from newAsk, is still the latest: no ask has been made since.
  isLatest(ask: number) {
    return ask === this.latest;
  }
}
