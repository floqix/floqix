import { useState, type ComponentType } from 'react';
import { DemoFrame } from '@/pages/skill-sync-review/components/DemoFrame';
import { DemoSync } from '@/pages/skill-sync-review/lib/demoSync';
import type { SkillSyncProps } from '@/pages/skill-sync-review/lib/interfaces/SkillSyncProps';
import { DemoSkillRow } from './components/DemoSkillRow';
import { SkillSyncDetails } from './components/SkillSyncDetails';

// The demo of an option that keeps the Skills page's list, and says at the end of each row
// where its skill is synced (RowEnd). A click on a row opens the skill's details, where you
// choose where it's synced.
interface SkillsListDemoProps {
  hint: string;
  RowEnd: ComponentType<SkillSyncProps>;
}

export function SkillsListDemo({ hint, RowEnd }: SkillsListDemoProps) {
  const sync = DemoSync.useDemoSync();
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const selected = DemoSync.SKILLS.find((skill) => skill.name === selectedName);

  return (
    <DemoFrame
      hint={hint}
      sync={sync}
      panel={selected && <SkillSyncDetails key={selected.name} sync={sync} skill={selected} onClose={() => setSelectedName(null)} />}
    >
      <div className="flex flex-col gap-0.5">
        {DemoSync.SKILLS.map((skill) => (
          <DemoSkillRow
            key={skill.name}
            skill={skill}
            selected={skill.name === selectedName}
            onSelect={() => setSelectedName(skill.name === selectedName ? null : skill.name)}
          >
            <RowEnd sync={sync} skill={skill} />
          </DemoSkillRow>
        ))}
      </div>
    </DemoFrame>
  );
}
