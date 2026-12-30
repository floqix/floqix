import { useState, type FormEvent, type ReactNode } from 'react';
import type { DemoApp } from '../../lib/demo-app/demoApp';
import { DialogSteps } from '../../lib/dialog-step/dialogSteps';
import { FirstProblem } from '../../lib/firstProblem';
import type { DemoHost } from '../../lib/interfaces/DemoHost';
import type { ProjectDraft } from '../../lib/projectDraft';
import { DemoDialog } from '../DemoDialog';
import { DialogFoot } from '../DialogFoot';
import { MachineRows } from '../MachineRows';
import { ProjectFields } from '../ProjectFields';

// New project and Project settings as they are now, a dialog, for the options that keep it: New
// project asks where first, and then for the name and folder, with what the option adds to them
// (children). It starts on those when the demo has filled them in. Once the project is created or
// saved, onSaved is called.
interface ProjectDialogProps {
  demo: DemoApp;
  draft: ProjectDraft;
  children?: ReactNode;
  onSaved?: () => void;
}

export function ProjectDialog({ demo, draft, children, onSaved }: ProjectDialogProps) {
  const isNew = demo.isNew();
  const [step, setStep] = useState(isNew && !draft.started.name ? DialogSteps.WHERE : DialogSteps.PROJECT);

  function handlePick(host: DemoHost) {
    draft.pickHost(host);
    setStep(DialogSteps.PROJECT);
  }

  function handleBack() {
    setStep(DialogSteps.WHERE);
  }

  function handleClose() {
    demo.cancel();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (demo.save()) onSaved?.();
    else FirstProblem.focusIn(event.currentTarget);
  }

  return (
    <DemoDialog
      title={isNew ? step.title(draft) : 'Project settings'}
      description={isNew ? step.description(draft) : undefined}
      step={step.key}
      takesFocus={demo.takesFocus()}
      onBack={isNew && step === DialogSteps.PROJECT ? handleBack : undefined}
      onClose={handleClose}
    >
      {step === DialogSteps.WHERE ? (
        <>
          <MachineRows hosts={demo.hosts} onPick={handlePick} />
          <DialogFoot onCancel={handleClose} />
        </>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
          <div className="relative flex min-h-0 flex-col gap-5 overflow-y-auto px-5 pt-1 pb-2 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
            <ProjectFields draft={draft}>{children}</ProjectFields>
          </div>
          <DialogFoot action={isNew ? 'Create project' : 'Save'} onCancel={handleClose} />
        </form>
      )}
    </DemoDialog>
  );
}
