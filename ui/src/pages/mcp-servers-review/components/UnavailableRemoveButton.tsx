import { Trash } from '@mynaui/icons-react';
import { Tooltip } from 'radix-ui';
import { PageButtons } from '@/components/skills-page/pageButtons';

// A Remove that can't be used, greyed out, as on a system skill's details, with why
// (why) in a tooltip under it after 400ms on it, or at once with keyboard focus, such as
// that it comes with Floqix.
//
// Its look is the system skill's Remove (see SkillDetails): faded to 40%, and the tooltip
// white, in 12px text with 8px corners and a small pointed tip, fading and growing in
// over 150ms.
interface UnavailableRemoveButtonProps {
  why: string;
}

export function UnavailableRemoveButton({ why }: UnavailableRemoveButtonProps) {
  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button type="button" aria-disabled="true" className={PageButtons.QUIET_SM_UNAVAILABLE}>
            <Trash size={14} aria-hidden="true" />
            Remove
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="bottom"
            sideOffset={0}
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
