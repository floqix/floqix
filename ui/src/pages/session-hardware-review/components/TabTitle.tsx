import { SidePanelCorner } from '@/components/claude-input/components/chat-side-panel/lib/sidePanelCorner';
import type { SessionPart } from '@/pages/session-hardware-review/lib/interfaces/SessionPart';
import { SessionParts } from '@/pages/session-hardware-review/lib/sessionParts';

// The top of every option's tab: its title, as each tab of the side panel has one (see
// ArtifactList), over what the session runs now (parts), counted. A count that doesn't fit
// in a narrow panel goes, the last first, rather than be cut short.
//
// Its look: the title in 15px semibold; the counts in 12px grey on one line, clear of the
// panel's tabs and button in the corner.
interface TabTitleProps {
  parts: readonly SessionPart[];
}

export function TabTitle({ parts }: TabTitleProps) {
  return (
    <header className={`flex shrink-0 flex-col pt-2.5 pb-3 pl-4 ${SidePanelCorner.CLEAR}`}>
      <h2 className="text-subtitle text-foreground">Performance</h2>
      <p className="flex h-4 flex-wrap gap-x-1 overflow-hidden text-small whitespace-nowrap text-muted-foreground tabular-nums">
        {SessionParts.counts(parts).map((words, index) => (
          <span key={words}>{index === 0 ? words : `· ${words}`}</span>
        ))}
      </p>
    </header>
  );
}
