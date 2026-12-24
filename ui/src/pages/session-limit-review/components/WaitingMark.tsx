import { ClockCircle } from '@mynaui/icons-react';
import { Hourglass } from 'lucide-react';
import { Tooltip } from 'radix-ui';

// The marks to pick from for a session that waits its turn.
export type MarkKind = 'clock' | 'hourglass' | 'place';

// The pop the app's marks come in with (see StatusMark).
const POP = 'animate-in fade-in-0 zoom-in-60 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none';

// The mark at the start of a session's row while it waits its turn, in the place and size
// of the app's own (see StatusMark), 12px and taking 8px of the row, in the sidebar's grey
// (muted-foreground), as nothing in it needs you. One of three (kind): Myna's clock in a
// circle, drawn as the check and the alert are; lucide's hourglass, as Myna has none, at
// the same weight; or its place in line (place), in 11px medium digits. It pops in as the
// app's marks do. Pointing at it says why the session waits (why), in the white tooltip
// that the app's buttons have.
interface WaitingMarkProps {
  kind: MarkKind;
  place: number;
  why: string;
}

export function WaitingMark({ kind, place, why }: WaitingMarkProps) {
  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <span aria-hidden="true" className="inline-flex h-full shrink-0 items-center justify-center px-1.5 text-muted-foreground">
            {kind === 'clock' ? (
              <ClockCircle size={12} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} className={`-mx-0.5 shrink-0 ${POP}`} />
            ) : kind === 'hourglass' ? (
              <Hourglass size={12} strokeWidth={1.5} className={`-mx-0.5 shrink-0 ${POP}`} />
            ) : (
              <span className={`-mx-0.5 inline-flex size-3 items-center justify-center text-caption font-medium tabular-nums ${POP}`}>{place}</span>
            )}
          </span>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="top"
            sideOffset={0}
            className="pointer-events-none z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in rounded-md bg-popover px-3 py-1.5 text-small text-wrap text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            {why}
            <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
