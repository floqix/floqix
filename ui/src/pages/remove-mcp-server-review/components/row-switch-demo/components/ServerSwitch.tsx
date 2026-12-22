import { Switch, Tooltip } from 'radix-ui';

// A server's switch in option C: on while Claude Code loads the server (on), and a click,
// or Space, turns it off or on again (onTurn). name names the server for screen readers.
// The switch of a server that can't be turned off (why, saying why) stays on, faded, does
// nothing, and pointing at it says why, as a system skill's Remove does.
//
// Its look: a 28 by 16px track, near-black while on and grey while off, with a white 12px
// knob that slides across it over 150ms, and a ring in the focus colour with keyboard
// focus.
interface ServerSwitchProps {
  name: string;
  on: boolean;
  why?: string;
  onTurn?: (on: boolean) => void;
}

export function ServerSwitch({ name, on, why, onTurn }: ServerSwitchProps) {
  function handleCheckedChange(checked: boolean) {
    if (!why) onTurn?.(checked);
  }

  const track = (
    <Switch.Root
      checked={on}
      onCheckedChange={handleCheckedChange}
      aria-label={name}
      aria-disabled={why ? true : undefined}
      className={[
        'relative inline-flex h-4 w-7 shrink-0 items-center rounded-full outline-none transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        on ? 'bg-primary' : 'bg-tile-remove',
        why ? 'cursor-default opacity-40' : 'cursor-pointer',
      ].join(' ')}
    >
      <Switch.Thumb className="block size-3 translate-x-0.5 rounded-full bg-on-dark transition-transform duration-150 data-[state=checked]:translate-x-3.5" />
    </Switch.Root>
  );
  if (!why) return track;

  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>{track}</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="bottom"
            sideOffset={4}
            className="pointer-events-none z-50 w-fit max-w-[280px] origin-(--radix-tooltip-content-transform-origin) animate-in rounded-md bg-popover px-3 py-1.5 text-small text-wrap text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            {why}
            <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
