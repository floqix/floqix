import { SyncLabel } from '@/components/skills-page/components/SyncLabel';
import { CustomizationLines } from '@/components/skills-page/lib/customizationLines';
import type { ProjectCopy } from '@/components/skills-page/lib/project-copies/interfaces/ProjectCopy';
import type { Skill } from '@/lib/bridge';

// A skill in the Skills page's list: its name, what it's for under it, or that its folder has gone
// (see CustomizationLines), and at its right how its copies in your projects are, for one that has
// any (copies; see SyncLabel). As the user asked, the row doesn't say where the skill is, such as
// Personal or a project's name: its page does. A click opens its page (onOpen).
//
// Its look: 8px in and 10px above and below, 8px corners, the name in 13px medium near-black and the
// line under it in 11px grey, the 4% fill while pointed at or focused, and the label at its right
// 12px from the words.
interface SkillRowProps {
  skill: Skill;
  copies?: ProjectCopy[];
  onOpen: () => void;
}

export function SkillRow({ skill, copies, onOpen }: SkillRowProps) {
  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-md px-2 py-2.5 text-left outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover"
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-control font-medium text-foreground">{skill.name}</p>
        <p className="truncate text-caption text-muted-foreground">{CustomizationLines.ofSkill(skill)}</p>
      </div>
      {copies && <SyncLabel copies={copies} />}
    </button>
  );
}
