import type { DemoSync } from '../lib/demo-sync/demoSync';
import { SkillListRow } from './SkillListRow';

// The Skills page's list as it is: a row for each skill (SkillListRow), the one that's open
// (selected) filled. A click on a row says so (onSelect, with the skill's name).
interface SkillListProps {
  sync: DemoSync;
  selected?: string;
  onSelect: (skill: string) => void;
}

export function SkillList({ sync, selected, onSelect }: SkillListProps) {
  return (
    <div className="-mx-2 flex flex-col gap-0.5">
      {sync.skills().map((skill) => (
        <SkillListRow key={skill.name} skill={skill} summary={sync.summaryOf(skill.name)} selected={skill.name === selected} onSelect={() => onSelect(skill.name)} />
      ))}
    </div>
  );
}
