import { MonitorSection } from '@/components/performance-monitor/components/MonitorSection';
import type { HostPageProps } from '../lib/interfaces/HostPageProps';
import { CheckedLine } from './CheckedLine';
import { CheckLine } from './CheckLine';
import { HostContents } from './HostContents';
import { HostFacts } from './HostFacts';
import { HostPageLayout } from './HostPageLayout';
import { OutdatedNote } from './OutdatedNote';

// The groups the checks are in, each named at its left for what needs it: the app, Claude, or
// all that runs on the machine.
const GROUPS = ['Floqix', 'Claude', 'Machine'] as const;

// Option A's page of a host: what its row says, then every health check in one card, in three
// groups and always in the same place, each with what it found, and under it, its sessions and
// projects. What's wrong is red where it stands in the list, with what to do under it.
export function OnePage({ host, health, checked, checking, takesFocus, onCheckAgain, onReconnect, onUpdate, onOpenSession, onNewProject, onRemove, onBack }: HostPageProps) {
  const checks = health.checks();

  return (
    <HostPageLayout host={host} takesFocus={takesFocus} onNewProject={onNewProject} onRemove={onRemove} onBack={onBack}>
      <HostFacts host={host} health={health} onUpdate={onUpdate} />
      <MonitorSection
        title="Health"
        description={health.isOutdated() && host.version && host.update ? <OutdatedNote version={host.version} update={host.update} onUpdate={onUpdate} /> : undefined}
        action={<CheckedLine checked={checked} checking={checking} onCheckAgain={onCheckAgain} />}
      >
        {GROUPS.map((group) => (
          <section key={group} aria-label={group} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 px-4 py-3 @max-lg:grid-cols-1 @max-lg:gap-y-1.5">
            <h5 className="text-control text-muted-foreground">{group}</h5>
            <ul className="flex min-w-0 flex-col gap-2">
              {checks
                .filter((check) => check.group === group)
                .map((check) => (
                  <li key={check.name}>
                    <CheckLine check={check} onReconnect={onReconnect} />
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </MonitorSection>
      <HostContents host={host} health={health} onOpenSession={onOpenSession} onNewProject={onNewProject} />
    </HostPageLayout>
  );
}
