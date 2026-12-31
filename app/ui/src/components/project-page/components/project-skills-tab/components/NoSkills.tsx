import { BookOpen } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';

// What stands in place of the skills on a project's page while you've added none, with the way to the
// Skills page, where you add them (onOpenSkills).
//
// Its look is that of the skills list in a chat's + menu with none: a faint 20px icon, a grey 13px
// line and a grey button, in the middle of a box with a hairline edge and 8px corners.
interface NoSkillsProps {
  onOpenSkills: () => void;
}

export function NoSkills({ onOpenSkills }: NoSkillsProps) {
  function handleClick() {
    onOpenSkills();
  }

  return (
    <div className="flex flex-col items-center gap-2 rounded-md border border-border px-4 py-6 text-center">
      <BookOpen size={20} aria-hidden="true" className="text-passive" />
      <p className="max-w-[40ch] text-control text-pretty text-muted-foreground">No skills yet. Add some on the Skills page, and they'll be here to turn on or off.</p>
      <button type="button" onClick={handleClick} className={PageButtons.SECONDARY_SM}>
        Open Skills
      </button>
    </div>
  );
}
