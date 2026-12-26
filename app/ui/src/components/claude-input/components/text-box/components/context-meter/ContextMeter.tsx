import { Tooltip } from 'radix-ui';
import type { ContextReading } from '@/lib/bridge';

// Where the ring changes colour, as a share of the window: from 70% a long task may not
// fit, and from 90% the next message itself may not.
const WARN = 0.7;
const CRITICAL = 0.9;

// The light theme's logo blue while there's room, its amber from 70%, its red from 90%.
// Tailwind only finds class names written out in full, so don't build them.
const RING = {
  normal: 'text-accent-blue',
  warn: 'text-caution',
  critical: 'text-destructive',
};

// A token count as briefly as it reads: "840", "40.4K", "1M".
function shortTokens(tokens: number) {
  const unit = (value: number) => value.toFixed(1).replace(/\.0$/, '');
  if (tokens < 1_000) return `${tokens}`;
  if (tokens < 1_000_000) return `${unit(tokens / 1_000)}K`;
  return `${unit(tokens / 1_000_000)}M`;
}

// How full the conversation's context window is (context, { used, window } in tokens,
// from Claude's last answer; see ContextMeter.main.ts), beside the + under the text box:
// a ring 20px across, drawn 3px thick, that fills clockwise from the top as the window
// fills, on a faint track of its own colour (22%).
// It's the logo blue while there's room, amber from 70% and red from 90% (RING). An
// almost empty window still shows a sliver, 8% of the ring, and the fill moves over
// 300ms as it changes. Nothing shows before Claude's first answer.
//
// Pointing at it for 400ms, or keyboard focus, shows how full it is above it: "Context
// window", then "40.4K / 1M tokens (4%)", and from 70% what that means for your next
// message, in a white tooltip with a faint edge and a small pointed tip. Screen readers
// hear it as a progress bar with the exact counts.
interface ContextMeterProps {
  context?: ContextReading;
}

export function ContextMeter({ context }: ContextMeterProps) {
  if (!context || context.window <= 0) return null;
  const fraction = Math.min(1, Math.max(0, context.used / context.window));
  const percent = Math.round(fraction * 100);
  const severity = fraction >= CRITICAL ? 'critical' : fraction >= WARN ? 'warn' : 'normal';
  const exact = `${context.used.toLocaleString()} / ${context.window.toLocaleString()}`;
  const filled = fraction > 0 ? Math.max(fraction * 100, 8) : 0;

  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <div
            role="progressbar"
            tabIndex={0}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-label="Context window used"
            aria-valuetext={`${exact} tokens (${percent}%)`}
            data-context-meter=""
            className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${RING[severity]}`}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 -rotate-90">
              <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="3" strokeOpacity="0.22" />
              <circle
                cx="12"
                cy="12"
                r="9"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray={`${filled} 100`}
                className="transition-[stroke-dasharray] duration-300"
              />
            </svg>
          </div>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            className="pointer-events-none z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in rounded-md border border-border-overlay bg-popover px-3 py-1.5 text-small text-wrap text-foreground fade-in-0 zoom-in-95 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            <p className="font-medium">Context window</p>
            <p className="tabular-nums">
              {shortTokens(context.used)} / {shortTokens(context.window)} tokens ({percent}%)
            </p>
            {severity !== 'normal' && (
              <p className="mt-1">
                {severity === 'critical'
                  ? 'The next turn may not fit. A new session starts with an empty context window.'
                  : 'The context window is almost full. A long task may not fit.'}
              </p>
            )}
            <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
