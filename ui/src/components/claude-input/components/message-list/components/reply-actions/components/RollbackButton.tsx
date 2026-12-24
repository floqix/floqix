import { Undo2 } from 'lucide-react';
import { Tooltip } from 'radix-ui';

// What the button says, as its tooltip and to screen readers.
const LABEL = 'Roll back to here';

// Asks to roll the conversation back to before the turn it's under (onRollback), which
// opens the confirmation that says what goes (see RollbackDialog): Claude forgets the
// turn and everything after it, and the files it changed since are restored. While Claude
// works, or is about to (disabled), it stays in its place, faded and inert, so the row
// never shifts.
//
// Its look is the fork button's beside it (ForkButton), a quiet 28px icon button:
// lucide's 14px undo-2 icon, at Myna's 1.5 stroke, in the chat's grey (64% of
// near-black), which stays as it is on hover. Hovering, or keyboard focus, shows a 4%
// fill that starts 4px inside the button's 8px corners and grows to its edge over 150ms,
// and goes at once when the pointer leaves; pressing deepens it to 7%. There is no focus
// ring. Disabled, it fades to half and takes no pointer, so no tooltip either.
//
// After 400ms on it, or at once with keyboard focus, a tooltip under it says what it
// does: white, 12px text, 8px corners, with a small pointed tip. It fades and grows in
// over 150ms and doesn't take the pointer.
interface RollbackButtonProps {
  onRollback: () => void;
  disabled: boolean;
}

export function RollbackButton({ onRollback, disabled }: RollbackButtonProps) {
  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button
            type="button"
            aria-label={LABEL}
            disabled={disabled}
            onClick={onRollback}
            className="relative isolate inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-chat-muted outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!"
          >
            <Undo2 size={14} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="bottom"
            sideOffset={0}
            className="pointer-events-none z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in rounded-md bg-popover px-3 py-1.5 text-small text-wrap text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            {LABEL}
            <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
