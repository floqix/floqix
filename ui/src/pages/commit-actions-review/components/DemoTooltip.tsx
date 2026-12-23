import type { ReactNode } from 'react';
import { Tooltip } from 'radix-ui';

// The app's tooltip (see IconButton), over what it's about (children), one element that
// takes a ref: its name (words), and in grey after it why it can't be used yet (note),
// when it can't. For the parts of a demo that IconButton doesn't draw, or draws disabled,
// which on their own show none.
interface DemoTooltipProps {
  words: string;
  note?: string;
  children: ReactNode;
}

export function DemoTooltip({ words, note, children }: DemoTooltipProps) {
  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="top"
            sideOffset={0}
            className="pointer-events-none z-50 flex w-fit origin-(--radix-tooltip-content-transform-origin) animate-in items-center gap-2 rounded-md bg-popover px-3 py-1.5 text-small text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            {words}
            {note ? <span className="text-muted-foreground">{note}</span> : null}
            <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
