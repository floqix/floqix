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
  static of(latest: AskedChange | undefined, requests: PermissionRequest[], givenAnswers: GivenAnswers): AskedChange | undefined {
    const [first] = givenAnswers.toAsk(requests).filter((request) => !request.questions);
    if (first?.change && !givenAnswers.isOnItsWay(first.id)) {
      const isKnown = latest?.id === first.id && latest.state === 'waiting';
      return isKnown ? latest : { id: first.id, change: first.change, state: 'waiting' };
    }
    if (!latest || latest.state === 'stopped' || requests.some(({ id }) => id === latest.id)) return latest;
    const isUnsent = givenAnswers.unsent().some(({ answer }) => answer.requestId === latest.id);
    return latest.state === 'waiting' || isUnsent ? { ...latest, state: 'stopped' } : latest;
  }

  // The latest change (latest) once you've answered (decision) the request with the ID id, which
  // may be about something else.
  static answered(latest: AskedChange | undefined, id: string, decision: PermissionDecision): AskedChange | undefined {
    if (latest?.id !== id) return latest;
    return { ...latest, state: decision === 'deny' ? 'denied' : 'allowed' };
  }
}
