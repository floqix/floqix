import { useRef, useState, type ReactNode } from 'react';
import { SidePanelRoom } from '@/lib/sidePanelRoom';
import type { DemoSync } from '../lib/demo-sync/demoSync';
import type { DemoSkill } from '../lib/interfaces/DemoSkill';
import { SampleSkills } from '../lib/sample-skills/sampleSkills';
import { SkillList } from './SkillList';
import { SkillsPageShell } from './SkillsPageShell';

// The Skills page as it is now: the list, and beside it the picked skill's side panel, which the
// option draws (panel), given the skill, whether it covers the list for want of room (see
// SidePanelRoom), and what closes it. It starts with the first skill picked. A click on another
// skill's row picks it, and a click on the picked one's closes its panel.
interface ListWithPanelProps {
  sync: DemoSync;
  panel: (skill: DemoSkill, covering: boolean, onClose: () => void) => ReactNode;
}

export function ListWithPanel({ sync, panel }: ListWithPanelProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const covering = SidePanelRoom.useTooNarrow(rowRef);
  const [open, setOpen] = useState<{ skill?: string }>({ skill: SampleSkills.FIRST });

  function handleSelect(skill: string) {
    setOpen(open.skill === skill ? {} : { skill });
  }

  function handleClose() {
    setOpen({});
  }

  return (
    <div ref={rowRef} className="relative flex h-full min-h-0">
      <div inert={covering && open.skill !== undefined} className="min-w-0 flex-1">
        <SkillsPageShell>
          <SkillList sync={sync} selected={open.skill} onSelect={handleSelect} />
        </SkillsPageShell>
      </div>
      {open.skill && panel(sync.skill(open.skill), covering, handleClose)}
    </div>
  );
}
