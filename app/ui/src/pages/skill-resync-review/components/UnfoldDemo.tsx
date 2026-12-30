import { useState } from 'react';
import type { DemoSync } from '../lib/demo-sync/demoSync';
import { SampleSkills } from '../lib/sample-skills/sampleSkills';
import { DemoFrame } from './DemoFrame';
import { SkillsPageShell } from './SkillsPageShell';
import { UnfoldingSkill } from './UnfoldingSkill';

// Option D: no side panel. A click on a skill unfolds it in the list, to its projects
// (UnfoldingSkill), and several can be open at once.
export function UnfoldDemo() {
  return <DemoFrame hint="Click code-review to fold it, and release-notes to unfold it. Both can be open at once.">{(sync) => <UnfoldingList sync={sync} />}</DemoFrame>;
}

// The list, with which of its skills are unfolded: the first, to start with.
interface UnfoldingListProps {
  sync: DemoSync;
}

function UnfoldingList({ sync }: UnfoldingListProps) {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set([SampleSkills.FIRST]));

  function handleToggle(skill: string) {
    setOpen(open.has(skill) ? new Set([...open].filter((name) => name !== skill)) : new Set([...open, skill]));
  }

  return (
    <SkillsPageShell>
      <div className="-mx-2 flex flex-col gap-0.5">
        {sync.skills().map((skill) => (
          <UnfoldingSkill key={skill.name} sync={sync} skill={skill} open={open.has(skill.name)} onToggle={() => handleToggle(skill.name)} />
        ))}
      </div>
    </SkillsPageShell>
  );
}
