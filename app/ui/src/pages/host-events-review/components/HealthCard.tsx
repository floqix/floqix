import { CardSection } from '@/components/common/CardSection';
import { CheckedLine } from '@/components/hosts-page/components/host-page/components/CheckedLine';
import { CheckLine } from '@/components/hosts-page/components/host-page/components/CheckLine';
import { OutdatedNote } from '@/components/hosts-page/components/host-page/components/OutdatedNote';
import { ClaudeGroup } from '@/components/hosts-page/lib/check-group/claudeGroup';
import { FloqixGroup } from '@/components/hosts-page/lib/check-group/floqixGroup';
import { MachineGroup } from '@/components/hosts-page/lib/check-group/machineGroup';
import type { DemoHost } from '../lib/demo-host/demoHost';

// The groups that the checks are in, in the page's order.
const GROUPS = [FloqixGroup.GROUP, ClaudeGroup.GROUP, MachineGroup.GROUP];

// The Health section of a host's page (host), as the app draws it (see HostPage): everything that's
// checked of it, with Check again. An option that has a tab of that name calls it something else
// (title).
interface HealthCardProps {
  host: DemoHost;
  title?: string;
}

export function HealthCard({ host, title = 'Health' }: HealthCardProps) {
  const { said, update } = host.listing();
  const unsaid = host.unsaid();
  const checks = host.checks();

  function handleUpdate() {
    void host.update();
  }

  function handleCheckAgain() {
    void host.checkAgain();
  }

  function handleReconnect() {
    void host.reconnect();
  }

  return (
    <CardSection
      title={title}
      description={unsaid && <OutdatedNote unsaid={unsaid} version={said?.version} update={update} onUpdate={handleUpdate} />}
      action={<CheckedLine at={host.checkedAt()} checking={host.isChecking()} onCheckAgain={handleCheckAgain} />}
    >
      {GROUPS.map((group) => (
        <section key={group.name()} aria-label={group.name()} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 px-4 py-3 @max-lg:grid-cols-1 @max-lg:gap-y-1.5">
          <h3 className="text-control text-muted-foreground">{group.name()}</h3>
          <ul className="flex min-w-0 flex-col gap-2">
            {checks
              .filter((check) => check.group === group)
              .map((check) => (
                <li key={check.name}>
                  <CheckLine check={check} onReconnect={handleReconnect} />
                </li>
              ))}
          </ul>
        </section>
      ))}
    </CardSection>
  );
}
