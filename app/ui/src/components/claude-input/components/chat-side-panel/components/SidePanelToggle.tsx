import { PanelRight } from '@mynaui/icons-react';
import { Tooltip } from 'radix-ui';
import { SidePanelShortcut } from '@/components/claude-input/lib/sidePanelShortcut';

// The look, kept whole for Tailwind to find.
const QUIET =
  'relative isolate inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none select-none transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 aria-pressed:text-foreground aria-pressed:before:inset-0 aria-pressed:before:bg-interactive-active aria-pressed:before:opacity-100 motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!';

// The button that opens and closes the chat's side panel (open says which it is now), and
// hands a click over to onToggle. It says "Open side panel" or "Close side panel", in its
// tooltip under it, with the keys that do the same, and for screen readers, and shows
// pressed while the panel is open.
//
// Its look: a quiet 28px icon button, with Myna's panel-right icon at 14px. The icon is
// grey, turning near-black over 200ms on hover or keyboard focus. A fill 4px inside the
// button shows at once and grows to its edge over 150ms, and darkens from 4% to 7% while
// pressed; while the panel is open, the 7% fill stays, at full size, with the icon
// near-black. With reduced motion the fill shows at full size without growing. The
// tooltip shows after 400ms, or at once with keyboard focus, drawn as the app's tooltips
// are (see IconButton), with the keys in grey after the words.
interface SidePanelToggleProps {
  open: boolean;
  onToggle: () => void;
}

export function SidePanelToggle({ open, onToggle }: SidePanelToggleProps) {
  const label = open ? 'Close side panel' : 'Open side panel';

  function handleClick() {
    onToggle();
  }

  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button type="button" aria-label={label} aria-pressed={open} onClick={handleClick} className={QUIET}>
            <PanelRight size={14} aria-hidden="true" />
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="bottom"
            sideOffset={4}
            className="pointer-events-none z-50 flex w-fit origin-(--radix-tooltip-content-transform-origin) animate-in items-center gap-2 rounded-md bg-popover px-3 py-1.5 text-small text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            {label}
            <span className="text-muted-foreground">{SidePanelShortcut.KEYS}</span>
            <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
