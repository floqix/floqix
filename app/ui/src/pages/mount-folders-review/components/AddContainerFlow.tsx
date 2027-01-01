import { useState, type ReactNode } from 'react';
import type { DemoContainer } from '../lib/demo-container/demoContainer';
import type { DemoProject } from '../lib/interfaces/DemoProject';
import { CreatedNote } from './CreatedNote';
import { DemoNote } from './DemoNote';
import { ProjectDialog } from './ProjectDialog';
import { SetupDialog } from './SetupDialog';

// Adding a container in a demo, and then a project on it, with what an option adds to Add a
// container (see SetupDialog). onBack goes back to what came before it, where something did.
interface AddContainerFlowProps {
  container: DemoContainer;
  underAddress?: ReactNode;
  foldersStep?: ReactNode;
  beforeStart?: ReactNode;
  underStart?: ReactNode;
  onBack?: () => void;
}

export function AddContainerFlow({ container, underAddress, foldersStep, beforeStart, underStart, onBack }: AddContainerFlowProps) {
  const [step, setStep] = useState('setup');
  const [project, setProject] = useState<DemoProject>();

  function handleClose() {
    setStep('closed');
  }

  function handleContinue() {
    setStep('project');
  }

  function handleReopen() {
    setStep('setup');
  }

  function handleCreate(created: DemoProject) {
    setProject(created);
    setStep('created');
  }

  if (step === 'created' && project) return <CreatedNote container={container} project={project} />;
  if (step === 'closed') {
    return (
      <DemoNote action="Open it again" onAction={handleReopen}>
        The dialog is closed.
      </DemoNote>
    );
  }
  if (step === 'project') return <ProjectDialog container={container} onCreate={handleCreate} onClose={handleClose} />;
  return (
    <SetupDialog container={container} underAddress={underAddress} foldersStep={foldersStep} beforeStart={beforeStart} underStart={underStart} onBack={onBack} onClose={handleClose} onContinue={handleContinue} />
  );
}
