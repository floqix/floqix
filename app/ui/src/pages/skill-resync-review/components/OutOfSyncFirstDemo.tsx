import { useRef, useState } from 'react';
import { CheckCircle } from '@mynaui/icons-react';
import { SidePanelRoom } from '@/lib/sidePanelRoom';
import { CopyStates } from '../lib/copy-state/copyStates';
import type { DemoSync } from '../lib/demo-sync/demoSync';
import { DemoFrame } from './DemoFrame';
import { OutOfSyncSection } from './OutOfSyncSection';
import { ProjectsSection } from './ProjectsSection';
import { SkillListRow } from './SkillListRow';
import { SkillPanel } from './SkillPanel';
import { SkillsPageShell } from './SkillsPageShell';

// Option F: the page starts with the skills that are out of sync, with the projects that need each
// (OutOfSyncSection), and one button for all of them. The rest follow. A click on a skill opens
// its side panel, with every project, as option A's.
export function OutOfSyncFirstDemo() {
  return (
    <DemoFrame sidePanel hint="Press Resync all and watch the section empty. Click a skill for its side panel, with every project.">
      {(sync) => <SplitList sync={sync} />}
    </DemoFrame>
  );
}

// The list in its two parts, and the skill whose side panel is open.
interface SplitListProps {
  sync: DemoSync;
}

function SplitList({ sync }: SplitListProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const covering = SidePanelRoom.useTooNarrow(rowRef);
  const [selected, setSelected] = useState<string>();
  const skills = sync.skills();
  const behind = skills.filter((skill) => sync.copiesOf(skill.name).some((copy) => copy.state.needsResync || copy.state === CopyStates.SYNCING));
  const rest = skills.filter((skill) => !behind.includes(skill));
  const hasProjects = skills.some((skill) => sync.copiesOf(skill.name).length > 0);
  const someOffline = skills.some((skill) => sync.summaryOf(skill.name).offline().length > 0);

  function handleSelect(skill: string) {
    setSelected(selected === skill ? undefined : skill);
  }

  return (
    <div ref={rowRef} className="relative flex h-full min-h-0">
      <div inert={covering && selected !== undefined} className="min-w-0 flex-1">
        <SkillsPageShell attention={behind.length > 0}>
          <div className="flex flex-col gap-6">
            {behind.length > 0 && <OutOfSyncSection sync={sync} skills={behind} selected={selected} onSelect={handleSelect} />}
            {rest.length > 0 && (
              <section aria-label={behind.length > 0 ? 'Synced' : 'Your skills'} className="flex flex-col gap-2">
                {behind.length > 0 && <h2 className="text-label font-medium text-foreground">Synced</h2>}
                {behind.length === 0 && hasProjects && (
                  <p className="flex items-center gap-2 text-control text-muted-foreground">
                    <CheckCircle size={14} aria-hidden="true" className="shrink-0 text-success" />
                    {someOffline ? 'Every project that Floqix can reach has your version of every skill.' : 'Every project has your version of every skill.'}
                  </p>
                )}
                <div className="-mx-2 flex flex-col gap-0.5">
                  {rest.map((skill) => (
                    <SkillListRow key={skill.name} skill={skill} summary={sync.summaryOf(skill.name)} selected={skill.name === selected} onSelect={() => handleSelect(skill.name)} />
                  ))}
                </div>
              </section>
            )}
          </div>
        </SkillsPageShell>
      </div>
      {selected && (
        <SkillPanel key={selected} skill={sync.skill(selected)} storageKey="review-skill-resync-f" covering={covering} onClose={() => setSelected(undefined)}>
          <ProjectsSection sync={sync} skill={selected} />
        </SkillPanel>
      )}
    </div>
  );
}
