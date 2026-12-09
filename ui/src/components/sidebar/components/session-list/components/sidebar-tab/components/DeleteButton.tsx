import { Trash } from '@mynaui/icons-react';
import { Tooltip } from 'radix-ui';

// The trash at the end of a tab's row. A click asks to delete the tab through onDelete;
// SidebarTab asks you to confirm before anything goes (ConfirmDialog). SidebarTab.css
// shows it only while you point at the row or keyboard focus is in it.
//
// Its look is the quiet 24px icon button, the same as the sidebar's +: Myna's trash at
// 14px in grey that turns near-black on hover or keyboard focus over 200ms, and a fill
// 4px inside the button that shows at once and grows to its edge over 150ms, goes at
// once when the pointer leaves, and darkens from 4% to 7% while pressed. The pointer is
// a hand over it. There is no focus ring. With reduced motion the fill shows at full
// size without growing.
//
// After 400ms on it, or at once with keyboard focus, a tooltip above it says "Delete
// session": white, 12px text, 8px corners, with a small pointed tip. It fades and grows
// in over 150ms and doesn't take the pointer. The colours are explained in Sidebar.tsx.
interface DeleteButtonProps {
  onDelete: () => void;
}

export function DeleteButton({ onDelete }: DeleteButtonProps) {
  function handleClick() {
    onDelete();
  }

  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button
            type="button"
            aria-label="Delete session"
            onClick={handleClick}
            className="relative isolate inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!"
          >
            <Trash size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="top"
            sideOffset={0}
            className="pointer-events-none z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in rounded-md bg-popover px-3 py-1.5 text-small text-wrap text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            Delete session
            <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
