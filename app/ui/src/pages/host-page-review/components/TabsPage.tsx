import { DangerCircle } from '@mynaui/icons-react';
import { Tabs } from 'radix-ui';
import { TabStyles } from '@/components/common/lib/tabStyles';
import { MonitorSection } from '@/components/performance-monitor/components/MonitorSection';
import type { HostPageProps } from '../lib/interfaces/HostPageProps';
import { CheckedLine } from './CheckedLine';
import { HealthChanges } from './HealthChanges';
import { HealthTable } from './HealthTable';
import { HostFacts } from './HostFacts';
import { HostPageLayout } from './HostPageLayout';
import { OutdatedNote } from './OutdatedNote';
import { ProjectList } from './ProjectList';
import { SessionList } from './SessionList';

// Option C's page of a host: what its row says, with Reconnect, which stays in view, over a tab
// for its health, one for its sessions and one for its projects, as the Performance page has
// tabs. Health has each check with its limit and since when it has been as it is (HealthTable),
// and what changed lately (HealthChanges), and its tab a red circle while a check fails.
export function TabsPage({ host, health, checked, checking, takesFocus, onCheckAgain, onReconnect, onUpdate, onOpenSession, onNewProject, onRemove, onBack }: HostPageProps) {
  const failed = health.failed().length;

  return (
    <HostPageLayout host={host} takesFocus={takesFocus} onNewProject={onNewProject} onRemove={onRemove} onBack={onBack}>
      <HostFacts host={host} health={health} onReconnect={onReconnect} onUpdate={onUpdate} />
      <Tabs.Root defaultValue="health" className="flex flex-col gap-5">
        <Tabs.List aria-label={`What the page shows of ${host.name}`} className={`grid-cols-3 ${TabStyles.LIST}`}>
          <Tabs.Trigger value="health" className={`px-2 ${TabStyles.TAB}`}>
            <span className="inline-flex items-center gap-1.5">
              Health
              {failed > 0 && <DangerCircle size={14} aria-hidden="true" className="shrink-0 text-destructive" />}
              {failed > 0 && <span className="sr-only">, {failed} failed</span>}
            </span>
          </Tabs.Trigger>
          <Tabs.Trigger value="sessions" className={`px-2 ${TabStyles.TAB}`}>
            Sessions <span className="font-normal text-passive tabular-nums @max-2xs:hidden">{host.sessions.length}</span>
          </Tabs.Trigger>
          <Tabs.Trigger value="projects" className={`px-2 ${TabStyles.TAB}`}>
            Projects <span className="font-normal text-passive tabular-nums @max-2xs:hidden">{host.projects.length}</span>
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="health" className="flex flex-col gap-7 rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <MonitorSection
            title="Checks"
            description={health.isOutdated() && host.version && host.update ? <OutdatedNote version={host.version} update={host.update} onUpdate={onUpdate} /> : undefined}
            action={<CheckedLine checked={checked} checking={checking} onCheckAgain={onCheckAgain} />}
          >
            <HealthTable checks={health.checks()} />
          </MonitorSection>
          <MonitorSection title="Recent changes">
            <HealthChanges host={host} health={health} />
          </MonitorSection>
        </Tabs.Content>
        <Tabs.Content value="sessions" className="rounded-md bg-card p-2 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <SessionList host={host} onOpen={onOpenSession} />
        </Tabs.Content>
        <Tabs.Content value="projects" className="rounded-md bg-card p-2 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <ProjectList host={host} />
        </Tabs.Content>
      </Tabs.Root>
    </HostPageLayout>
  );
}
