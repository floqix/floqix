import type { ReactNode } from 'react';
import { Tooltip } from 'radix-ui';
import type { PlaceInLine } from '@/lib/interfaces/PlaceInLine';
import { SessionLineWords } from '@/lib/sessionLineWords';

// What pointing at the hourglass of a session that waits its turn (children; see
// StatusMark) says: where it is in line (line), and the most sessions its project runs at
// the same time, as in "2nd in line · max 3 concurrent sessions". It shows as the app's
// other tooltips do (see IconButton), above the mark after 400ms, anywhere in the 20px the
// mark takes at the start of the 32px row.
interface WaitingTooltipProps {
  line: PlaceInLine;
  children: ReactNode;
}

export function WaitingTooltip({ line, children }: WaitingTooltipProps) {
  const { place, limit } = line;
  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <span className="-mx-1.5 inline-flex h-8 items-center px-1.5">{children}</span>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="top"
            sideOffset={0}
            className="pointer-events-none z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in rounded-md bg-popover px-3 py-1.5 text-small text-wrap text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            {SessionLineWords.place(place)}
            {limit !== undefined && ` · max ${SessionLineWords.sessions(limit)}`}
            <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
