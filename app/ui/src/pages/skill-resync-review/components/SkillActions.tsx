import { BookOpen, Folder, Trash } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';

// What you can do with a skill, as its side panel offers it now: Read SKILL.md, Show in folder and
// Remove, which do nothing in a demo. Read SKILL.md is near-black, but light grey where resyncing
// is the main thing to do (quiet).
interface SkillActionsProps {
  quiet?: boolean;
}

export function SkillActions({ quiet = false }: SkillActionsProps) {
  return (
    <>
      <button type="button" className={quiet ? PageButtons.SECONDARY_SM : PageButtons.PRIMARY_SM}>
        <BookOpen size={14} aria-hidden="true" />
        Read SKILL.md
      </button>
      <button type="button" className={PageButtons.SECONDARY_SM}>
        <Folder size={14} aria-hidden="true" />
        Show in folder
      </button>
      <button type="button" className={PageButtons.QUIET_SM}>
        <Trash size={14} aria-hidden="true" />
        Remove
      </button>
    </>
  );
}
