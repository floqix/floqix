import { useState } from 'react';
import { Tabs } from 'radix-ui';
import { TabStyles } from '@/components/common/lib/tabStyles';
import { SidePanelSection } from '@/components/common/SidePanel';
import { DemoFrame } from '@/pages/skill-sync-review/components/DemoFrame';
import { DetailsPanel } from '@/pages/skill-sync-review/components/DetailsPanel';
import { SyncRow } from '@/pages/skill-sync-review/components/SyncRow';
import { DemoSync, type SyncState } from '@/pages/skill-sync-review/lib/demoSync';
import type { SyncTarget } from '@/pages/skill-sync-review/lib/interfaces/SyncTarget';
import { SyncWords } from '@/pages/skill-sync-review/lib/syncWords';
import { TargetRow } from './components/TargetRow';

// Option D's demo: a third tab on the Skills page, Hosts, which lists each container and
// project on a host. A click on one opens the skills it has, each with a switch. The other
// tabs stay as they are in the app, so they only show where Hosts would be.
export function HostsDemo() {
  const sync = DemoSync.useDemoSync();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = sync.targets().find((target) => target.id === selectedId);

  function count(target: SyncTarget, state: SyncState) {
    return DemoSync.SKILLS.filter((skill) => sync.of(skill, target).state === state).length;
  }

  return (
    <DemoFrame
      hint="Click a container or a host's project to choose the skills it has."
      sync={sync}
      panel={
        selected && (
          <DetailsPanel title={SyncWords.target(selected)} subtitle={`${selected.folder}/${DemoSync.FOLDER}`} onClose={() => setSelectedId(null)}>
            <SidePanelSection title="Skills">
              <ul>
                {DemoSync.SKILLS.map((skill) => (
                  <SyncRow
                    key={skill.name}
                    name={skill.name}
                    sync={sync.of(skill, selected)}
                    onTurn={(on) => sync.turn(skill, selected, on)}
                    onRetry={() => sync.copy(skill, selected)}
                  />
                ))}
              </ul>
            </SidePanelSection>
          </DetailsPanel>
        )
      }
    >
      <Tabs.Root value="hosts" className="flex flex-col gap-4">
        <Tabs.List aria-label="What the page lists" className={`mx-2 w-fit grid-cols-3 ${TabStyles.LIST}`}>
          <Tabs.Trigger value="skills" disabled className={`min-w-0 px-3 ${TabStyles.TAB}`}>
            <span className="block truncate">Skills</span>
          </Tabs.Trigger>
          <Tabs.Trigger value="servers" disabled className={`min-w-0 px-3 ${TabStyles.TAB}`}>
            <span className="block truncate">MCP servers</span>
          </Tabs.Trigger>
          <Tabs.Trigger value="hosts" className={`min-w-0 px-3 ${TabStyles.TAB}`}>
            <span className="block truncate">Hosts</span>
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="hosts" className="flex flex-col gap-0.5 outline-none">
          {sync.targets().map((target) => (
            <TargetRow
              key={target.id}
              target={target}
              folder={`${target.folder}/${DemoSync.FOLDER}`}
              synced={count(target, 'synced')}
              failed={count(target, 'failed')}
              selected={target.id === selectedId}
              onSelect={() => setSelectedId(target.id === selectedId ? null : target.id)}
            />
          ))}
        </Tabs.Content>
      </Tabs.Root>
    </DemoFrame>
  );
}
