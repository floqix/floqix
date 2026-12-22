import { SkillRow } from '@/components/skills-page/components/SkillRow';
import { SystemSkills } from '@/components/skills-page/components/SystemSkills';
import type { Skill } from '@/lib/bridge';
import { PickedItem, type Picked } from '../lib/pickedItem';

// The skills in a demo, as the Skills page lists them: yours (skills), a row each, then
// the system skills (systemSkills) folded away under their line until you unfold them
// (systemOpen, said through onSystemOpenChange). A click on a row picks it (onPick), and
// the row of what's picked (picked) shows open.
interface SkillListProps {
  skills: Skill[];
  systemSkills: Skill[];
  picked: Picked | null;
  systemOpen: boolean;
  onSystemOpenChange: (open: boolean) => void;
  onPick: (picked: Picked) => void;
}

export function SkillList({ skills, systemSkills, picked, systemOpen, onSystemOpenChange, onPick }: SkillListProps) {
  function handlePickSystemSkill(path: string) {
    const skill = systemSkills.find((each) => each.path === path);
    if (skill) onPick({ kind: 'skill', skill });
  }

  return (
    <>
      {skills.length > 0 && (
        <section aria-label="Your skills" className="flex flex-col gap-0.5">
          {skills.map((skill) => (
            <SkillRow key={skill.path} skill={skill} selected={PickedItem.isSkill(picked, skill)} onSelect={() => onPick({ kind: 'skill', skill })} />
          ))}
        </section>
      )}
      {systemSkills.length > 0 && (
        <SystemSkills
          skills={systemSkills}
          open={systemOpen}
          selectedPath={picked?.kind === 'skill' ? picked.skill.path : undefined}
          onOpenChange={onSystemOpenChange}
          onSelect={handlePickSystemSkill}
        />
      )}
    </>
  );
}
