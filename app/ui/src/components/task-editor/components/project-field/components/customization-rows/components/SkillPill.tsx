import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { SkillDetails } from '@/components/task-editor/components/SkillDetails';
import type { SlashCommand } from '@/lib/bridge';
import { CustomizationPill } from './CustomizationPill';

// A skill that a task's project gives Claude (skill), as its /name, whose card says what it
// is (SkillDetails), and ends in a button that adds it to the task's description, or once
// the description names it (named), shows it there. Either goes to onShow, and moves the
// focus to the description, which closes the card.
interface SkillPillProps {
  skill: SlashCommand;
  named: boolean;
  onShow: () => void;
}

export function SkillPill({ skill, named, onShow }: SkillPillProps) {
  return (
    <CustomizationPill
      name={`/${skill.name}`}
      foot={
        <button type="button" onClick={onShow} className={DIALOG_BUTTONS_SMALL.secondary}>
          {named ? 'Show in the description' : 'Add to the description'}
        </button>
      }
    >
      <SkillDetails skill={skill} />
    </CustomizationPill>
  );
}
