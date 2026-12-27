import { MeterBar } from '@/components/common/MeterBar';
import { MeterSizes } from '@/components/common/lib/meter-size/meterSizes';
import { MeterTones } from '@/components/common/lib/meter-tone/meterTones';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { HostCheck } from '@/components/hosts-page/lib/interfaces/HostCheck';
import { StepStatusIcon } from '@/components/StepStatusIcon';
import { SetupStepStates } from '@/lib/setup-step-state/setupStepStates';

// What a screen reader hears of each check before what it found, as its icon says it.
const STATES = new Map([
  ['found', 'passed'],
  ['failed', 'failed'],
  ['pending', 'not checked'],
  ['running', 'under way'],
]);

// One of the things that are checked of a host (check) on one line of its page, as a step of
// setting a host up is (see StepLine): its icon, its name, and what was found, with a bar of how
// much is taken where it measures that. Under one that failed are why, in the words of what ran
// into it, what to do about it, and Reconnect, where that does it (onReconnect).
//
// Its look: 13px, the name in near-black in a column of its own and what was found in grey, both
// in red when it failed, with a 4px bar at the end of the line; why in 12px grey, and what to do
// in 12px near-black. In little room, what was found goes under the name, without the bar.
interface CheckLineProps {
  check: HostCheck;
  onReconnect: () => void;
}

export function CheckLine({ check, onReconnect }: CheckLineProps) {
  const { name, state, result, room, why, help, reconnects } = check;
  const failed = state === SetupStepStates.FAILED;

  function handleReconnect() {
    onReconnect();
  }

  return (
    <div className="@container">
      <div className="grid grid-cols-[16px_minmax(0,1fr)] gap-x-2.5">
        <span className="grid h-5 place-items-center">
          <StepStatusIcon state={state} />
        </span>
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex min-w-0 gap-x-3 text-control @max-2xs:flex-col">
            <span className={`w-22 shrink-0 ${failed ? 'font-medium text-destructive-heading' : 'text-foreground'}`}>{name}</span>
            <span className="sr-only">{STATES.get(state.text)}: </span>
            <span className={`min-w-0 flex-1 [overflow-wrap:anywhere] tabular-nums ${failed ? 'text-destructive' : 'text-muted-foreground'}`}>{result}</span>
            {room && (
              <span className="flex h-5 w-24 shrink-0 items-center @max-md:hidden">
                <MeterBar size={MeterSizes.SMALL} parts={[{ value: room.total - room.free, tone: failed ? MeterTones.DESTRUCTIVE : MeterTones.PASSIVE }]} total={room.total} />
              </span>
            )}
          </div>
          {why && <p className="text-small-relaxed [overflow-wrap:anywhere] text-muted-foreground">{why}</p>}
          {help && <p className="text-small-relaxed text-pretty [overflow-wrap:anywhere] text-foreground">{help}</p>}
          {reconnects && (
            <button type="button" onClick={handleReconnect} className={`${PageButtons.PRIMARY_SM} self-start`}>
              Reconnect
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
