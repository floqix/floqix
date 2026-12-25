import { InfoCircle } from '@mynaui/icons-react';
import { Tooltip } from 'radix-ui';

// Why the limit can't be set, as the tooltip says.
const WHY_DISABLED = 'Only for projects in a container or on an SSH host. This project is on your local machine.';

// The badge after the name of the limit on concurrent sessions while it's disabled, as the
// user picked in a design review: "Containers and hosts only". After 400ms on it, or at once
// with keyboard focus, a tooltip over it says why. id is for the setting to name it by, for
// screen readers.
//
// Its look: a round-ended outline 20px tall, 8px in at the sides, of 10px medium near-black
// text with a 12px info icon after it. Keyboard focus shows the app's grey outline 2px out.
// Its tooltip is the one on Remove for what comes with Floqix (see UnavailableRemoveButton).
interface HostsOnlyBadgeProps {
  id: string;
}

export function HostsOnlyBadge({ id }: HostsOnlyBadgeProps) {
  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button
            type="button"
            id={id}
            className="inline-flex h-5 shrink-0 cursor-default items-center gap-1 rounded-full border border-border px-2 text-micro font-medium text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Containers and hosts only
            <InfoCircle size={12} aria-hidden="true" />
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="top"
            sideOffset={0}
            className="pointer-events-none z-50 w-fit max-w-[280px] origin-(--radix-tooltip-content-transform-origin) animate-in rounded-md bg-popover px-3 py-1.5 text-small text-wrap text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            {WHY_DISABLED}
            <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
