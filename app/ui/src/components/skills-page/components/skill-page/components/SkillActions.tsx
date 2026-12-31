import { Folder, Trash } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { UnavailableRemoveButton } from '@/components/skills-page/components/UnavailableRemoveButton';
import type { Skill } from '@/lib/bridge';

// What you can do with a skill, on its page (skill): Show in folder opens its folder in the
// system's file manager, and is there only while its folder is. Remove (onRemove) asks first. A
// system skill, which comes with the app, can't be removed: its Remove is disabled, and says why
// (see UnavailableRemoveButton).
//
// Its look: a grey Show in folder and a quiet Remove with a trash icon.
interface SkillActionsProps {
  skill: Skill;
  onRemove: () => void;
}

export function SkillActions({ skill, onRemove }: SkillActionsProps) {
  function handleShowInFolder() {
    window.skills.showInFolder(skill.path).catch((error: unknown) => console.error("Couldn't show the skill's folder:", error));
  }

  function handleRemove() {
    onRemove();
  }

  return (
    <>
      {!skill.missing && (
        <button type="button" onClick={handleShowInFolder} className={PageButtons.SECONDARY_SM}>
          <Folder size={14} aria-hidden="true" />
          Show in folder
        </button>
      )}
      {skill.scope === 'system' ? (
        <UnavailableRemoveButton />
      ) : (
        <button type="button" onClick={handleRemove} className={PageButtons.QUIET_SM}>
          <Trash size={14} aria-hidden="true" />
          Remove
        </button>
      )}
    </>
  );
}
