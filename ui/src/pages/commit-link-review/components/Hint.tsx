import type { ReactElement } from 'react';
import { Tooltip } from 'radix-ui';

// Says what a mark means (text) in a tooltip while you point at it (children: one
// element that takes a ref, such as a span), as the app's tooltips do.
//
// Its look, as IconButton's tooltip: above the mark after 400ms, white, 12px text, 8px
// corners, with a small pointed tip.
interface HintProps {
  text: string;
  children: ReactElement;
}

export function Hint({ text, children }: HintProps) {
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
            {text}
            <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
