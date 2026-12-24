import { DemoFrame } from '@/pages/skill-sync-review/components/DemoFrame';
import { HostIcon } from '@/pages/skill-sync-review/components/HostIcon';
import { DemoSync } from '@/pages/skill-sync-review/lib/demoSync';
import type { DemoSkill } from '@/pages/skill-sync-review/lib/interfaces/DemoSkill';
import type { SyncTarget } from '@/pages/skill-sync-review/lib/interfaces/SyncTarget';
import { SyncWords } from '@/pages/skill-sync-review/lib/syncWords';
import { GridCell } from './components/GridCell';

// Option C's demo: a grid of every skill against every container and project on a host.
export function GridDemo() {
  const sync = DemoSync.useDemoSync();

  function handleCell(skill: DemoSkill, target: SyncTarget) {
    const { state } = sync.of(skill, target);
    sync.turn(skill, target, state === 'off' || state === 'failed');
  }

  return (
    <DemoFrame hint="Click a cell to sync a skill there, or to stop. Point at one to read what its icon means." sync={sync}>
      <div className="overflow-x-auto px-2 pt-2">
        <table className="w-full min-w-[440px] table-fixed border-collapse">
          <thead>
            <tr>
              <th scope="col" className="w-[34%] pb-2 text-left text-caption font-medium text-muted-foreground">
                Skill
              </th>
              {sync.targets().map((target) => (
                <th key={target.id} scope="col" className="px-1 pb-2 align-bottom text-caption font-medium text-foreground">
                  <span className="flex flex-col items-center gap-1">
                    <HostIcon kind={target.kind} />
                    <span className="max-w-full truncate">{target.host}</span>
                    <span className="max-w-full truncate text-muted-foreground">{target.offline ? 'Offline' : (target.project ?? 'Container')}</span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DemoSync.SKILLS.map((skill) => (
              <tr key={skill.name} className="border-t border-border">
                <th scope="row" className="truncate pr-2 text-left text-control font-medium text-foreground">
                  {skill.name}
                </th>
                {sync.targets().map((target) => (
                  <td key={target.id}>
                    <GridCell label={`${skill.name} on ${SyncWords.target(target)}`} sync={sync.of(skill, target)} onClick={() => handleCell(skill, target)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DemoFrame>
  );
}
