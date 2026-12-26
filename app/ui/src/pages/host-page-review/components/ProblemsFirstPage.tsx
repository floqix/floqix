import { useState } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import type { HostPageProps } from '../lib/interfaces/HostPageProps';
import { CheckedLine } from './CheckedLine';
import { CheckLine } from './CheckLine';
import { HealthVerdict } from './HealthVerdict';
import { HostContents } from './HostContents';
import { HostFacts } from './HostFacts';
import { HostPageLayout } from './HostPageLayout';

// Option B's page of a host: what its row says, then one card that leads with whether Claude
// can work there, or what's wrong (HealthVerdict), over a line that counts the other checks and
// opens them, as the steps of setting a host up fold (see SetupStepSummary). Under it are its
// sessions and projects.
export function ProblemsFirstPage({ host, health, checked, checking, takesFocus, onCheckAgain, onReconnect, onUpdate, onOpenSession, onNewProject, onRemove, onBack }: HostPageProps) {
  const [open, setOpen] = useState(false);
  const others = health.checks().filter((check) => check.state !== 'failed');
  const passed = health.passed().length;
  const unchecked = others.length - passed;
  const counts = [passed ? `${passed} ${passed === 1 ? 'check' : 'checks'} passed` : '', unchecked ? `${unchecked} not checked` : ''].filter(Boolean).join(', ');

  function handleToggle() {
    setOpen(!open);
  }

  return (
    <HostPageLayout host={host} takesFocus={takesFocus} onNewProject={onNewProject} onRemove={onRemove} onBack={onBack}>
      <HostFacts host={host} health={health} onUpdate={onUpdate} />
      <section aria-label="Health" className="flex flex-col divide-y divide-border overflow-hidden rounded-md bg-card">
        <HealthVerdict host={host} health={health} onReconnect={onReconnect} onUpdate={onUpdate} />
        <div className="flex flex-wrap items-center justify-between gap-x-3 px-4 py-1.5">
          <button
            type="button"
            aria-expanded={open}
            onClick={handleToggle}
            className="flex h-7 cursor-pointer items-center gap-1 rounded-sm text-small text-muted-foreground tabular-nums outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <CollapseChevron open={open} />
            {counts}
          </button>
          <CheckedLine checked={checked} checking={checking} onCheckAgain={onCheckAgain} />
        </div>
        {open && (
          <ul className="flex flex-col gap-2 px-4 py-3">
            {others.map((check) => (
              <li key={check.name}>
                <CheckLine check={check} onReconnect={onReconnect} />
              </li>
            ))}
          </ul>
        )}
      </section>
      <HostContents host={host} health={health} onOpenSession={onOpenSession} onNewProject={onNewProject} />
    </HostPageLayout>
  );
}
