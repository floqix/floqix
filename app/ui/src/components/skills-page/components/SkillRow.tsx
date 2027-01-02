import { CustomizationLines } from '@/lib/customizationLines';
import type { Skill } from '@/lib/bridge';

// A skill in the Skills page's list: its name, what it's for under it, or that its folder has gone
// (see CustomizationLines). As the user asked, the row doesn't say where the skill is, such as
// Personal or a project's name: its page does. A click opens its page (onOpen).
//
// Its look: 8px in and 10px above and below, 8px corners, the name in 13px medium near-black and the
// line under it in 11px grey, and the 4% fill while pointed at or focused.
interface SkillRowProps {
  skill: Skill;
  onOpen: () => void;
}

export function SkillRow({ skill, onOpen }: SkillRowProps) {
  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="block w-full min-w-0 cursor-pointer rounded-md px-2 py-2.5 text-left outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover"
    >
      <p className="truncate text-control font-medium text-foreground">{skill.name}</p>
      <p className="truncate text-caption text-muted-foreground">{CustomizationLines.ofSkill(skill)}</p>
    </button>
  );
}
