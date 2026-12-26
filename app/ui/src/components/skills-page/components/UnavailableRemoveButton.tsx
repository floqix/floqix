import { Trash } from '@mynaui/icons-react';
import { Tooltip } from 'radix-ui';
import { PageButtons } from '@/components/common/lib/pageButtons';

// Why what comes with Floqix can't be removed, as the tooltip says unless it's told another
// reason.
const WHY_NOT_REMOVED = "It comes with Floqix, so it can't be removed.";

// Remove, disabled, in the details of what comes with Floqix and can't be removed: a
// system skill (see SkillDetails) or a system MCP server (see McpServerDetails), as the
// user asked, or a project skill (see SkillDetails), which says its own reason (reason). It
// does nothing, but after 400ms on it, or at once with keyboard focus, a tooltip under it
// says why.
//
// Its look is the page's quiet button faded (PageButtons.QUIET_SM_UNAVAILABLE), and its
// tooltip the Fork button's: white, 12px text, 8px corners, with a small pointed tip,
// fading and growing in over 150ms.
interface UnavailableRemoveButtonProps {
  reason?: string;
}

export function UnavailableRemoveButton({ reason = WHY_NOT_REMOVED }: UnavailableRemoveButtonProps) {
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
            className="pointer-events-none z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in rounded-md bg-popover px-3 py-1.5 text-small text-wrap text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            {reason}
            <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
