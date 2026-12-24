import type { ReactElement } from 'react';
import { Tooltip } from 'radix-ui';

// The tooltip of the button that opens a session from the table (children): where the
// session stands (state), and under it, in grey, one thing more (detail). It's drawn and
// timed as IconButton's is.
interface SessionTooltipProps {
  state: string;
  detail: string;
  children: ReactElement;
}

export function SessionTooltip({ state, detail, children }: SessionTooltipProps) {
  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="top"
            sideOffset={0}
            className="pointer-events-none z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in rounded-md bg-popover px-3 py-1.5 text-small text-wrap text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            <span className="block">{state}</span>
            <span className="block text-muted-foreground">{detail}</span>
            <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
