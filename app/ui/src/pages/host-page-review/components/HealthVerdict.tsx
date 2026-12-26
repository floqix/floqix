import type { ReactNode } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { StepStatusIcon } from '@/components/StepStatusIcon';
import type { DemoHealth } from '../lib/demoHealth';
import type { DemoHost } from '../lib/interfaces/DemoHost';
import type { HealthCheck } from '../lib/interfaces/HealthCheck';
import { OutdatedNote } from './OutdatedNote';

// What option B's page leads with: whether Claude can work on a host (host, health), in a
// sentence, or what's wrong there, one block for each problem, with what was found, what to do
// about it, and Reconnect, where that puts it right (onReconnect). For a host that can't check
// itself yet, it's the update that lets it (onUpdate).
interface HealthVerdictProps {
  host: DemoHost;
  health: DemoHealth;
  onReconnect: () => void;
  onUpdate: () => void;
}

export function HealthVerdict({ host, health, onReconnect, onUpdate }: HealthVerdictProps) {
  function handleReconnect() {
    onReconnect();
  }

  if (health.status() === 'connecting') return <Verdict state="running" title={`Connecting to ${host.name}`} />;
  if (health.isOutdated() && host.version && host.update) {
    return (
      <Verdict state="pending" title={`Floqix is connected to ${host.name}, but can't tell yet whether Claude can work there`}>
        <OutdatedNote version={host.version} update={host.update} onUpdate={onUpdate} />
      </Verdict>
    );
  }
  if (health.failed().length === 0) {
    return (
      <Verdict state="found" title="Claude can work here">
        Every check passed.
      </Verdict>
    );
  }
  return (
    <>
      {health.failed().map((check) => (
        <Verdict
          key={check.name}
          state="failed"
          title={check.problem ?? check.name}
          action={
            check.reconnects && (
              <button type="button" onClick={handleReconnect} className={PageButtons.PRIMARY_SM}>
                Reconnect
              </button>
            )
          }
        >
          {check.saysResult ? '' : `${check.result}. `}
          {check.help}
        </Verdict>
      ))}
    </>
  );
}

// One block: its icon (state), what it comes to in 14px semibold (title), what more there is to
// say in 13px grey (children), and under it a button, where there's one to press (action).
interface VerdictProps {
  state: HealthCheck['state'];
  title: string;
  action?: ReactNode;
  children?: ReactNode;
}

function Verdict({ state, title, action, children }: VerdictProps) {
  return (
    <div className="grid grid-cols-[16px_minmax(0,1fr)] gap-x-3 px-4 py-3.5">
      <span className="grid h-5 place-items-center">
        <StepStatusIcon state={state} />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h5 className="text-title text-foreground">{title}</h5>
        {children && <p className="text-control text-pretty text-muted-foreground">{children}</p>}
        {action && <div className="pt-2">{action}</div>}
      </div>
    </div>
  );
}
