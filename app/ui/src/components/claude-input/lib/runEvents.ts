import { useEffect, useLayoutEffect, useRef } from 'react';
import type { RunEvent } from '@/lib/bridge';

// What comes of a tab's claude runs, as the main process tells the page (see RunEvent),
// for the tab's chat. A chat hears them from its first render until it goes, and as it
// starts, it asks for all the main process has of its runs (see replayRuns in
// ClaudeBridge), which comes the same way, after anything already on its way.
export class RunEvents {
  // Calls onEvent with each run event of the tab with the ID tabId, the onEvent of the
  // chat's latest render, so it sees the chat as it is now.
  static useRunEvents(tabId: number, onEvent: (event: RunEvent) => void) {
    const latest = useRef<(event: RunEvent) => void>(undefined);
    useLayoutEffect(() => {
      latest.current = onEvent;
    });
    useEffect(() => {
      const stop = window.claude.onRunEvent((id, event) => {
        if (id === tabId) latest.current?.(event);
      });
      window.claude.replayRuns(tabId);
      return stop;
    }, []);
  }
}
