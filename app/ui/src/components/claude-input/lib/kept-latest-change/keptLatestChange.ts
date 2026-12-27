import { useEffect, useState } from 'react';
import type { PermissionDecision, PermissionRequest } from '@/lib/bridge';
import type { AskedChange } from '@/lib/interfaces/AskedChange';
import { SessionStore } from '@/services/session-store/sessionStore';
import type { GivenAnswers } from '../givenAnswers';
import { LatestChange } from './latestChange';

// The change to a file that Claude last asked you to allow in a chat, for the side panel's Changes
// tab (see LatestChange), as the chat keeps it for when it starts over.
export class KeptLatestChange {
  // The change as of this render, or undefined while Claude hasn't asked about any.
  readonly now: AskedChange | undefined;
  private readonly setLatest: (change: (latest: AskedChange | undefined) => AskedChange | undefined) => void;

  private constructor(now: AskedChange | undefined, setLatest: KeptLatestChange['setLatest']) {
    this.now = now;
    this.setLatest = setLatest;
  }

  // The latest change of the chat that calls it, of the tab with the ID tabId, with what Claude
  // waits on you for (requests) and your answers to that (givenAnswers), once the chat knows what
  // Claude waits for (caughtUp), and until then as it was kept.
  static useKeptLatestChange(tabId: number, requests: PermissionRequest[], givenAnswers: GivenAnswers, caughtUp: boolean) {
    const sessionStore = SessionStore.useSessionStore();
    const [latest, setLatest] = useState(() => sessionStore.kept(tabId, 'latestChange'));
    const now = caughtUp ? LatestChange.of(latest, requests, givenAnswers) : latest;
    if (now !== latest) setLatest(now);

    useEffect(() => {
      if (now) sessionStore.keep(tabId, 'latestChange', now);
    }, [now]);

    return new KeptLatestChange(now, setLatest);
  }

  // Takes your answer (decision) to the request with the ID id, as you give it.
  answered(id: string, decision: PermissionDecision) {
    this.setLatest((latest) => LatestChange.answered(latest, id, decision));
  }
}
