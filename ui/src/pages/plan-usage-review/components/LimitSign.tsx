import { Tooltip } from 'radix-ui';
import type { PlanLimit } from '../lib/PlanLimit';
import { LimitMark } from './LimitMark';

// Today's usage-limit sign under the text box, made clearer: it shows once Claude Code
// warns of a limit (limit), rather than from a fixed 82%, as a pie in amber, or once the
// limit is reached, a clock in red (LimitMark), 14px on a round 22px spot that tints as
// you point at it. Pointing at it for 400ms names the limit, "Approaching your weekly
// limit" in the darker amber, or "5-hour limit reached" in the darker red, over "84%
// used · resets Fri 8:00 AM, in 1d 22h" in grey, on a white card. A click opens the
// details (onOpen). Nothing shows while no limit is warned of.
interface LimitSignProps {
  limit: PlanLimit | undefined;
  onOpen: () => void;
}

export function LimitSign({ limit, onOpen }: LimitSignProps) {
  if (!limit) return null;
  const reached = limit.state === 'reached';
  const label = reached ? `${limit.name} reached` : `Approaching your ${limit.called}`;
  const detail = `${limit.used}% used · resets ${limit.resets}, in ${limit.resetsIn}`;

  function handleClick() {
    onOpen();
  }

  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-label={`${label}. ${detail}`}
            onClick={handleClick}
            className="ml-0.5 inline-flex size-[22px] shrink-0 animate-in cursor-pointer items-center justify-center rounded-full outline-none duration-200 zoom-in-50 fade-in-0 hover:bg-interactive-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:animate-none"
          >
            <LimitMark state={limit.state} size={14} />
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            sideOffset={6}
            className="pointer-events-none z-50 flex w-fit origin-(--radix-tooltip-content-transform-origin) animate-in flex-col gap-0.5 rounded-lg border border-border-overlay bg-popover px-3 py-2 whitespace-nowrap text-foreground shadow-popover fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            <span className={`text-small font-medium ${reached ? 'text-destructive-heading' : 'text-caution-heading'}`}>{label}</span>
            <span className="text-detail text-muted-foreground tabular-nums">{detail}</span>
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
