import { useState, type FormEvent } from 'react';
import type { DemoApp } from '../../../lib/demo-app/demoApp';
import { DialogSteps } from '../../../lib/dialog-step/dialogSteps';
import { FirstProblem } from '../../../lib/firstProblem';
import type { DemoHost } from '../../../lib/interfaces/DemoHost';
import type { ProjectDraft } from '../../../lib/projectDraft';
import { DemoDialog } from '../../DemoDialog';
import { DialogFoot } from '../../DialogFoot';
import { MachineRows } from '../../MachineRows';
import { PickSummary } from '../../PickSummary';
import { ProjectFields } from '../../ProjectFields';
import { SkillChecklist } from './SkillChecklist';

// New project in three steps: where, then its name and folder, whose Continue checks them, and then
// its skills, where Create project is. Its arrow, Escape and a click outside go back a step, with
// everything as you left it. A project that the demo has filled in starts on its skills.
interface StepDialogProps {
  demo: DemoApp;
  draft: ProjectDraft;
}

export function StepDialog({ demo, draft }: StepDialogProps) {
  const [step, setStep] = useState(draft.started.name ? DialogSteps.SKILLS : DialogSteps.WHERE);

  function handlePick(host: DemoHost) {
    draft.pickHost(host);
    setStep(DialogSteps.PROJECT);
  }

  function handleBack() {
    setStep(step === DialogSteps.SKILLS ? DialogSteps.PROJECT : DialogSteps.WHERE);
  }

  function handleClose() {
    demo.cancel();
  }

  function handleContinue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft.check()) setStep(DialogSteps.SKILLS);
    else FirstProblem.focusIn(event.currentTarget);
  }

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    demo.save();
  }

  return (
    <DemoDialog
      title={step.title(draft)}
      description={step.description(draft)}
      step={step.key}
      takesFocus={demo.takesFocus()}
      onBack={step === DialogSteps.WHERE ? undefined : handleBack}
      onClose={handleClose}
    >
      {step === DialogSteps.WHERE && (
        <>
          <MachineRows hosts={demo.hosts} onPick={handlePick} />
          <DialogFoot onCancel={handleClose} />
        </>
      )}
      {step === DialogSteps.PROJECT && (
        <form onSubmit={handleContinue} noValidate className="flex min-h-0 flex-col">
          <div className="relative flex min-h-0 flex-col gap-5 overflow-y-auto px-5 pt-1 pb-2 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
            <ProjectFields draft={draft} />
          </div>
          <DialogFoot action="Continue" onCancel={handleClose} />
        </form>
      )}
      {step === DialogSteps.SKILLS && (
        <form onSubmit={handleCreate} noValidate className="flex min-h-0 flex-col">
          <SkillChecklist demo={demo} draft={draft} />
          <DialogFoot action="Create project" onCancel={handleClose}>
            <PickSummary demo={demo} draft={draft} />
          </DialogFoot>
        </form>
      )}
    </DemoDialog>
  );
}
