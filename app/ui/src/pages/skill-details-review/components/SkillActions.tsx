import { Folder, Trash } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';

// A skill's two actions, as its details have them now: a grey Show in folder and a quiet
// Remove. In a demo they do nothing.
export function SkillActions() {
  return (
    <>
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
