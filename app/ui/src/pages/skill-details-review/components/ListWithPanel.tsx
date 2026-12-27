import { useRef, type ReactNode } from 'react';
import type { Skill } from '@/lib/bridge';
import { SidePanelRoom } from '@/lib/sidePanelRoom';
import { SampleSkills } from '../lib/sampleSkills';
import { SkillList } from './SkillList';

// The Skills page as it is now: the list, and beside it the picked skill's (selected)
// side panel, which the option draws (panel), given the skill and whether it covers the
// list for want of room (see SidePanelRoom). onSelect picks another skill, or none.
interface ListWithPanelProps {
  selected: string | undefined;
  onSelect: (name: string | undefined) => void;
  panel: (skill: Skill, covering: boolean) => ReactNode;
}

export function ListWithPanel({ selected, onSelect, panel }: ListWithPanelProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const covering = SidePanelRoom.useTooNarrow(rowRef);
  const skill = selected ? SampleSkills.named(selected) : undefined;

  return (
    <div ref={rowRef} className="relative flex h-full min-h-0">
      <SkillList selected={selected} onSelect={onSelect} />
      {skill && panel(skill, covering)}
    </div>
  );
}
