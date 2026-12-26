import { MeterBar } from '@/components/common/MeterBar';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { StepStatusIcon } from '@/components/StepStatusIcon';
import type { HealthCheck } from '../lib/interfaces/HealthCheck';

// What a screen reader hears of each check before what it found, as the icon says it.
const STATES: Record<HealthCheck['state'], string> = { found: 'passed', failed: 'failed', pending: 'not checked', running: 'under way' };

// One of a host's checks (check) on one line, as a step of setting a host up is (see
// StepLine): its icon, its name, and what it found, with a bar of how much is taken where it
// measures that. Under one that failed is what to do about it, and Reconnect, where that puts
// it right (onReconnect). In little room, what it found goes under its name, without the bar.
interface CheckLineProps {
  check: HealthCheck;
  onReconnect: () => void;
}

export function CheckLine({ check, onReconnect }: CheckLineProps) {
  const { name, state, result, room, help, reconnects } = check;
  const failed = state === 'failed';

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
            <span className="sr-only">{STATES[state]}: </span>
            <span className={`min-w-0 flex-1 [overflow-wrap:anywhere] tabular-nums ${failed ? 'text-destructive' : 'text-muted-foreground'}`}>{result}</span>
            {room && (
              <span className="flex h-5 w-24 shrink-0 items-center @max-md:hidden">
                <MeterBar size="small" parts={[{ value: room.total - room.free, tone: failed ? 'destructive' : 'passive' }]} total={room.total} />
              </span>
            )}
          </div>
          {failed && help && <p className="text-small-relaxed text-pretty text-foreground">{help}</p>}
          {failed && reconnects && (
            <button type="button" onClick={handleReconnect} className={`${PageButtons.PRIMARY_SM} self-start`}>
              Reconnect
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
