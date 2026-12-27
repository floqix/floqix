import { useEffect, useLayoutEffect, useRef } from 'react';
import type { ChatRun } from './ChatRun';
import { RunEventHandlers } from './run-event-handlers/runEventHandlers';

// What comes of a tab's claude runs, as the main process tells the page (see RunEvent),
// for the tab's chat, which says what it does with each kind (see ChatRun). A chat hears
// them from its first render until it goes, and as it starts, it asks for all the main
// process has of its runs (see replayRuns in ClaudeBridge), which comes the same way, after
// anything already on its way.
export class RunEvents {
  // Has chat do its part with each run event of the tab with the ID tabId, as the chat's
  // latest render gives it. One can come before the chat has rendered with the one before it
  // (see "ClaudeInput" in CLAUDE.md), so chat keeps what one needs of another in a ref.
  static useRunEvents(tabId: number, chat: ChatRun) {
    const latest = useRef<RunEventHandlers>(undefined);
    useLayoutEffect(() => {
      latest.current = new RunEventHandlers(chat);
    });
    useEffect(() => {
      const stop = window.claude.onRunEvent((id, event) => {
        if (id === tabId) latest.current?.handle(event);
      });
      window.claude.replayRuns(tabId);
      return stop;
    }, []);
  }
}
