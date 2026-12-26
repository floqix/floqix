import type { ReactNode } from 'react';
import { Tooltip } from 'radix-ui';

// A button over a read tab's status indicator that marks the tab unread again, such as to
// come back to it later, reported through onMarkUnread. A tab is marked read by opening
// it (see Sessions), so an unread tab has no button, as the user asked. Its icon
// (children) is the indicator the tab would get, which SidebarTab hands it: the green
// check of a new answer, or the red alert when the latest answer was an error, which a
// tab shows whether it's read or not (StatusIndicator). SidebarTab hides the status
// indicator while the button is pointed at or has keyboard focus, so the dot seems to
// turn into the check, and the alert stays as it is. Otherwise the button shows nothing,
// and the indicator under it shows through.
//
// Its look is the sidebar's quiet 24px icon button, as DeleteButton's: a fill 4px inside
// the button that grows to its edge over 150ms and darkens from 4% to 7% while pressed,
// with no focus ring. After 400ms on it, or at once with keyboard focus, a tooltip above
// it says "Mark as unread", as DeleteButton's says "Delete session". Screen readers hear
// the same.
interface MarkUnreadButtonProps {
  onMarkUnread: () => void;
  children: ReactNode;
}

export function MarkUnreadButton({ onMarkUnread, children }: MarkUnreadButtonProps) {
  function handleClick() {
    onMarkUnread();
  }

  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button
            type="button"
            aria-label="Mark as unread"
            onClick={handleClick}
            className="group/read relative isolate inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md outline-none select-none before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:before:inset-0 motion-reduce:before:transition-none!"
          >
            <span className="flex opacity-0 group-hover/read:opacity-100 group-focus-visible/read:opacity-100">{children}</span>
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="top"
            sideOffset={0}
            className="pointer-events-none z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in rounded-md bg-popover px-3 py-1.5 text-small text-wrap text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            Mark as unread
            <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
