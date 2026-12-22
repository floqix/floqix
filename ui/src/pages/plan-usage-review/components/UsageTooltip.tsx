import type { ReactNode } from 'react';
import { Tooltip } from 'radix-ui';
import type { PlanLimit } from '../lib/PlanLimit';

// What pointing at a usage display for 400ms says, or keyboard focus on it (children,
// a button): each of its limits (limits) on a line, its name and then how much is used
// and when it resets, "35% used · resets 3:45 PM", and under them that a click shows the
// details. It's the context meter's tooltip, on a white card with a faint edge, 8px
// corners and the popover's shadow, 6px from what it's about.
interface UsageTooltipProps {
  limits: PlanLimit[];
  children: ReactNode;
}

export function UsageTooltip({ limits, children }: UsageTooltipProps) {
  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            sideOffset={6}
            className="pointer-events-none z-50 flex w-fit origin-(--radix-tooltip-content-transform-origin) animate-in flex-col gap-0.5 rounded-lg border border-border-overlay bg-popover px-3 py-2 text-small whitespace-nowrap text-foreground shadow-popover fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            {limits.map((limit) => (
              <p key={limit.name} className="flex items-center gap-4">
                <span className="font-medium">{limit.name}</span>
                <span className="ml-auto text-muted-foreground tabular-nums">
                  {limit.used}% used · resets {limit.resets}
                </span>
              </p>
            ))}
            <p className="mt-1 text-detail text-muted-foreground">Click for the details</p>
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
