// Its imports come by their path rather than through @/, and with their extension, so the
// test beside this file, which Node runs, can load it.
import type { PermissionDecision, PermissionRequest } from '../../../../lib/bridge.ts';
import type { AskedChange } from '../../../../lib/interfaces/AskedChange.ts';
import type { GivenAnswers } from '../givenAnswers.ts';

// The change to a file that Claude last asked you to allow in a chat, for the side panel's Changes
// tab (see ChangeView): the one the permission prompt asks about, which then stays, with what came
// of it, until Claude asks about another, so that you can still read it once you've answered.
export class LatestChange {
  // The latest change (latest, or undefined while Claude hasn't asked about any), as it is with
  // what Claude waits on you for now (requests, the oldest first) and your answers to that
  // (givenAnswers). The same one while nothing about it has changed, so the chat doesn't render for
  // nothing.
  //
  // An answer that couldn't go leaves the change waiting for another. One that's held until it's
  // the session's turn to run counts for nothing once Claude has dropped what it was to.
  static of(requests: PermissionRequest[], givenAnswers: GivenAnswers, latest?: AskedChange) {
    const [first] = givenAnswers.toAsk(requests).filter((request) => !request.questions);
    if (first?.change && !givenAnswers.isOnItsWay(first.id)) {
      const isKnown = latest?.id === first.id && latest.state === 'waiting';
      const asked: AskedChange = { id: first.id, change: first.change, state: 'waiting' };
      return isKnown ? latest : asked;
    }
    if (!latest || latest.state === 'stopped' || requests.some(({ id }) => id === latest.id)) return latest;
    const isUnsent = givenAnswers.unsent().some(({ answer }) => answer.requestId === latest.id);
    const stopped: AskedChange = { ...latest, state: 'stopped' };
    return latest.state === 'waiting' || isUnsent ? stopped : latest;
  }

  // The latest change (latest) once you've answered (decision) the request with the ID id, which
  // may be about something else.
  static answered(id: string, decision: PermissionDecision, latest?: AskedChange) {
    if (latest?.id !== id) return latest;
    const answered: AskedChange = { ...latest, state: decision === 'deny' ? 'denied' : 'allowed' };
    return answered;
  }
}
