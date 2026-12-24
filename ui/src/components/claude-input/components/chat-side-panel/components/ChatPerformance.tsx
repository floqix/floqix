import { Activity } from '@mynaui/icons-react';
import { SidePanelCorner } from '@/components/claude-input/components/chat-side-panel/lib/sidePanelCorner';

// How the chat's session is doing and what it takes from the computer, in the side
// panel's Performance tab: nothing yet, as the user asked for the tab first and what's in
// it later. Under the title, Performance, a line says "Nothing yet", and in the middle,
// what will show there.
//
// Its look: the title as the Artifacts tab's (see ArtifactList), 15px semibold over a 12px
// grey line, 16px in and clear of the panel's tabs and button in its top right corner
// (see SidePanelCorner); in the middle, a 20px light grey pulse over 13px grey words, as
// the Artifacts tab is before Claude has made anything.
export function ChatPerformance() {
  return (
    <div className="flex h-full flex-col">
      <header className={`flex shrink-0 flex-col pt-2.5 pb-3 pl-4 ${SidePanelCorner.CLEAR}`}>
        <h2 className="text-subtitle text-foreground">Performance</h2>
        <p className="text-small text-muted-foreground">Nothing yet</p>
      </header>
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-8 pb-16 text-center">
        <Activity size={20} aria-hidden="true" className="text-passive" />
        <p className="max-w-[300px] text-control text-muted-foreground">
          How this chat’s session is doing, and what it takes from the computer, will show here.
        </p>
      </div>
    </div>
  );
}
