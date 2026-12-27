import { MeterBar } from '@/components/common/MeterBar';
import { MeterSizes } from '@/components/common/lib/meter-size/meterSizes';
import { MeterTones } from '@/components/common/lib/meter-tone/meterTones';
import type { SystemUsage } from '@/components/claude-input/components/chat-side-panel/components/chat-performance/lib/systemUsage';

// How much of the system's CPU or memory (title) is in use now (usage), on a bar of all
// there is: by the session, then by the rest of the system. What's free is the rest of the
// bar's track, and is written over it, as that says whether there's room for more work.
// Under the bar is what each colour is, with its figure, written by format. While usage
// isn't known, the bar is empty and the words stand without figures, so nothing moves as
// they come.
//
// Its look: the name in 12px medium grey, with what's free in 12px near-black at the right;
// the bar 8px tall, the session's part near-black and the rest of the system's light grey;
// under it, 11px grey words, each after an 8px square of its colour, the session's in a
// 124px column, as wide as its longest figure, so the rest's stay in place as it changes.
// In a panel too narrow for all the words, "Rest of the system" is "Rest".
interface SystemUsageBarProps {
  title: string;
  usage?: SystemUsage;
  format: (value: number) => string;
}

export function SystemUsageBar({ title, usage, format }: SystemUsageBarProps) {
  return (
    <section className="@container flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-small font-medium text-muted-foreground">{title}</h3>
        {usage && <p className="text-small text-foreground tabular-nums">{format(usage.free)} free</p>}
      </div>
      <MeterBar
        size={MeterSizes.LARGE}
        parts={[
          { value: usage?.session ?? 0, tone: MeterTones.PRIMARY },
          { value: usage?.rest ?? 0, tone: MeterTones.PASSIVE },
        ]}
        total={usage?.total ?? 0}
      />
      <p className="flex items-center gap-4 text-caption whitespace-nowrap text-muted-foreground tabular-nums">
        <span className="flex min-w-31 items-center gap-1.5">
          <span aria-hidden="true" className={`size-2 rounded-[2px] ${MeterTones.PRIMARY.fillClass}`} />
          <span>This session {usage && format(usage.session)}</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className={`size-2 rounded-[2px] ${MeterTones.PASSIVE.fillClass}`} />
          <span>
            Rest <span className="@max-[360px]:hidden">of the system </span>
            {usage && format(usage.rest)}
          </span>
        </span>
      </p>
    </section>
  );
}
