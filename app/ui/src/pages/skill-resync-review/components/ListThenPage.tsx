import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { DemoSync } from '../lib/demo-sync/demoSync';
import type { DemoSkill } from '../lib/interfaces/DemoSkill';
import { SampleSkills } from '../lib/sample-skills/sampleSkills';
import { SkillList } from './SkillList';
import { SkillsPageShell } from './SkillsPageShell';

// The Skills page without a side panel: a click on a skill opens it as a page in the list's place,
// which the option draws (page), given the skill, whether its way back takes the focus, which it
// doesn't as the review opens, and what goes back. The list stays as you left it meanwhile, and
// the skill's row has the focus once you're back. It starts on the first skill's page.
interface ListThenPageProps {
  sync: DemoSync;
  page: (skill: DemoSkill, focusOnOpen: boolean, onBack: () => void) => ReactNode;
}

export function ListThenPage({ sync, page }: ListThenPageProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<{ skill?: string; left?: string; clicked: boolean }>({ skill: SampleSkills.FIRST, clicked: false });

  useEffect(() => {
    if (!open.left) return;
    const row = listRef.current?.querySelector(`[data-skill="${open.left}"]`);
    if (row instanceof HTMLElement) row.focus({ preventScroll: true });
  }, [open.left]);

  function handleSelect(skill: string) {
    setOpen({ skill, clicked: true });
  }

  function handleBack() {
    setOpen({ left: open.skill, clicked: true });
  }

  return (
    <>
      <div ref={listRef} hidden={open.skill !== undefined} className="h-full">
        <SkillsPageShell>
          <SkillList sync={sync} onSelect={handleSelect} />
        </SkillsPageShell>
      </div>
      {open.skill && page(sync.skill(open.skill), open.clicked, handleBack)}
    </>
  );
}
