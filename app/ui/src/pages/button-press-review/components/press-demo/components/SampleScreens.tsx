import { ArrowUp } from '@mynaui/icons-react';
import { FormStyles } from '@/components/common/lib/formStyles';
import { ButtonKinds } from '../../../lib/button-kind/buttonKinds';
import type { PressLook } from '../../../lib/press-look/pressLook';
import { PressButton } from '../../PressButton';

// The app's black buttons where you meet them, which answer as look has it: New task at the top of
// the Tasks page, Create project at the foot of New project, beside its grey Cancel, and the round
// one that sends a message in the text box. They do nothing but answer, so that's all you see.
interface SampleScreensProps {
  look: PressLook;
}

export function SampleScreens({ look }: SampleScreensProps) {
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border bg-background p-4">
      <div className="flex items-center justify-between gap-4">
        <span className="text-heading">Tasks</span>
        <PressButton look={look} kind={ButtonKinds.PAGE}>
          New task
        </PressButton>
      </div>
      <div className="flex flex-col gap-4 rounded-[10px] border border-border bg-popover p-4">
        <span className="text-body font-semibold">New project</span>
        <div className="flex flex-col gap-2">
          <span className={FormStyles.LABEL}>Name</span>
          <span className={`flex items-center ${FormStyles.FIELD}`}>Garden</span>
        </div>
        <div className="flex justify-end gap-2">
          <PressButton look={look} kind={ButtonKinds.CANCEL}>
            Cancel
          </PressButton>
          <PressButton look={look} kind={ButtonKinds.DIALOG}>
            Create project
          </PressButton>
        </div>
      </div>
      <div className="flex items-end justify-between gap-4 rounded-2xl border border-border bg-card p-3 pl-5">
        <span className="py-1 text-prompt">Water the beds and the pots today</span>
        <PressButton look={look} kind={ButtonKinds.SEND} label="Send message">
          <ArrowUp size={14} aria-hidden="true" />
        </PressButton>
      </div>
    </div>
  );
}
