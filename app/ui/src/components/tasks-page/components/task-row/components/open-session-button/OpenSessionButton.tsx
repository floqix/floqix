import { memo } from 'react';
import { Tooltip } from 'radix-ui';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { StatusIndicator } from '@/components/status-indicator/StatusIndicator';
import type { Tab } from '@/lib/bridge';
import { SessionStates } from '@/lib/session-state/sessionStates';
import { SessionSummary } from './components/SessionSummary';
import { SessionWords } from '@/lib/sessionWords';

// The button in a task's row that opens the session Claude picked the task up in (session),
// as a click on the session's row in the sidebar does (onOpen, with its ID). As the user
// picked from a design review, it always says Open, after what Claude is doing in the
// session, as that row shows it (StatusIndicator). Pointing at it says the same in words,
// and how long ago your last message there was (SessionSummary); while the session waits its
// turn to run, that's where it is in line (inLine). Screen readers hear which task the
// session is on, by its ID (displayId), and what Claude is doing.
//
// Its look: a page's light grey button (PageButtons.SECONDARY_SM), 28px tall, with the 12px
// indicator 6px before the word. The tooltip shows as the app's others do (see IconButton),
// above it after 400ms, or at once with keyboard focus.
//
// Drawn again only when what it shows changes, rather than at each step of a drag, as the
// row's menus are (see FieldCells).
interface OpenSessionButtonProps {
  displayId: string;
  session: Tab;
  inLine?: string;
  onOpen: (id: number) => void;
}

export const OpenSessionButton = memo(function OpenSessionButton({ displayId, session, inLine, onOpen }: OpenSessionButtonProps) {
  const words = inLine ?? SessionWords.of(session);

  function handleClick() {
    onOpen(session.id);
  }

  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button type="button" aria-label={`Open the session on ${displayId}: ${words}`} onClick={handleClick} className={PageButtons.SECONDARY_SM}>
            {/* The indicator's own 12px, without the room it keeps on its sides. */}
            <span className="-mx-1 flex shrink-0">
              <StatusIndicator state={SessionStates.of(session)} />
            </span>
            Open
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="top"
            sideOffset={0}
            className="pointer-events-none z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in rounded-md bg-popover px-3 py-1.5 text-small text-wrap text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            {session.lastMessageAt === undefined ? words : <SessionSummary session={session} inLine={inLine} at={session.lastMessageAt} />}
            <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
});
