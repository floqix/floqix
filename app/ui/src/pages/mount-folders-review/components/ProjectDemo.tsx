import { useEffect, useId, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { DangerTriangle } from '@mynaui/icons-react';
import { RadioGroup } from 'radix-ui';
import { BusyLine } from '@/components/claude-sign-in-panel/components/BusyLine';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { FormStyles } from '@/components/common/lib/formStyles';
import { RadioItem } from '@/components/common/RadioItem';
import { SetupStepSummary } from '@/components/setup-step-summary/SetupStepSummary';
import type { DemoContainer } from '../lib/demo-container/demoContainer';
import type { FolderMount } from '../lib/folder-mounts/folderMount';
import type { DemoProject } from '../lib/interfaces/DemoProject';
import { CommandBlock } from './CommandBlock';
import { CreatedNote } from './CreatedNote';
import { DemoDialog } from './DemoDialog';
import { DemoFrame } from './DemoFrame';
import { DemoNote } from './DemoNote';
import { HomeWarning } from './HomeWarning';

// Option D: a folder picked with each project, in New project on a container that's set up already,
// as Add a container stays as it is. The project's folder is in the container, or on its machine, and
// then Create project mounts it, which recreates the container, or on a remote host, has you run the
// command again.
export function ProjectDemo() {
  return (
    <DemoFrame hint="Add a container stays as it is, so this starts from New project, on a container that's set up already." options={{ startsOnRequest: true, isSetUp: true }}>
      {(container) => <ProjectFlow container={container} />}
    </DemoFrame>
  );
}

// Option D's dialogs for its container.
interface ProjectFlowProps {
  container: DemoContainer;
}

function ProjectFlow({ container }: ProjectFlowProps) {
  const [step, setStep] = useState('project');
  const [project, setProject] = useState<DemoProject>();
  const mounting = step === 'mounting';
  const mounted = mounting && container.isConnected() && !container.isBehind();

  useEffect(() => {
    if (mounted) setStep('created');
  }, [mounted]);

  function handleCreate(created: DemoProject, mount?: FolderMount) {
    setProject(created);
    if (!mount) {
      setStep('created');
      return;
    }
    container.start();
    setStep('mounting');
  }

  function handleClose() {
    setStep('closed');
  }

  function handleReopen() {
    setStep('project');
  }

  if (step === 'created' && project) return <CreatedNote container={container} project={project} />;
  if (step === 'closed') {
    return (
      <DemoNote action="Open it again" onAction={handleReopen}>
        The dialog is closed.
      </DemoNote>
    );
  }
  if (mounting && !container.machine.isLocal) {
    return (
      <DemoDialog title={`Mount the folder on ${container.machine.address}`} description="Run the command again. It recreates the container with the project's folder mounted." step={step} takesFocus={container.isUsed()} onClose={handleClose}>
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto px-5 pt-1 pb-5">
          <CommandBlock container={container} />
          <SetupStepSummary steps={container.steps()} label={`Connecting to ${container.machine.address}`} onRetry={ignore} />
        </div>
      </DemoDialog>
    );
  }
  return <MountedProjectDialog container={container} mounting={mounting} onCreate={handleCreate} onClose={handleClose} />;
}

// New project on a container, where its folder is either in the container or on its machine, and then
// mounted in it, on Create project. While that's under way (mounting), it says so.
interface MountedProjectDialogProps {
  container: DemoContainer;
  mounting: boolean;
  onCreate: (project: DemoProject, mount?: FolderMount) => void;
  onClose: () => void;
}

function MountedProjectDialog({ container, mounting, onCreate, onClose }: MountedProjectDialogProps) {
  const id = useId();
  const { folders, machine } = container;
  const [name, setName] = useState('');
  // Whether you've named the project yourself, rather than let its folder name it.
  const [isNamed, setIsNamed] = useState(false);
  const [inside, setInside] = useState('');
  const [where, setWhere] = useState('container');
  const [asked, setAsked] = useState(false);
  const [mount] = folders.mounts().all();
  const onMachine = where === 'machine';
  const working = container.sessionsAtWork();
  const nameProblem = asked && !name.trim() ? 'Give the project a name.' : undefined;
  const insideProblem = asked && !onMachine && !inside.trim().startsWith('/') ? 'Give the absolute path to the folder, starting with /.' : undefined;
  const isEmpty = !mount?.source.trim();
  const emptyProblem = asked ? machine.absoluteAdvice : undefined;
  const mountProblem = isEmpty ? emptyProblem : (folders.sourceProblem(mount) ?? folders.targetProblem(mount));

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value);
    setIsNamed(event.target.value.trim() !== '');
  }

  function handleInsideChange(event: ChangeEvent<HTMLInputElement>) {
    setInside(event.target.value);
  }

  function handleWhereChange(value: string) {
    setWhere(value);
    if (value === 'machine' && !mount) folders.change(folders.newMount());
    if (value === 'container') folders.goBackTo(container.mounted());
  }

  function handleSourceChange(event: ChangeEvent<HTMLInputElement>) {
    if (!mount) return;
    folders.type(mount.withSource(event.target.value));
  }

  function handleBrowse() {
    if (mount) folders.browse(mount);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setAsked(true);
    if (!name.trim()) return;
    if (!onMachine && inside.trim().startsWith('/')) onCreate({ name: name.trim(), folder: inside.trim() });
    if (onMachine && mount && mount.source.trim() && folders.areFinished()) onCreate({ name: name.trim(), folder: mount.target() }, mount);
  }

  // The folder picked names the project, until you name it yourself.
  useEffect(() => {
    if (onMachine && mount && !isNamed) setName(mount.name());
  }, [mount?.source]);

  return (
    <DemoDialog title={`New project on ${machine.address}`} description={`Its sessions run in the container on ${machine.address}, in its folder there.`} step="project" takesFocus={container.isUsed()} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
        <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-5 pt-1 pb-2">
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-name`} className={FormStyles.LABEL}>
              Name
            </label>
            <input id={`${id}-name`} value={name} onChange={handleNameChange} autoComplete="off" spellCheck={false} placeholder="My project" aria-invalid={nameProblem ? true : undefined} className={FormStyles.FIELD} />
            {nameProblem && <p className={FormStyles.PROBLEM}>{nameProblem}</p>}
          </div>
          <RadioGroup.Root value={where} onValueChange={handleWhereChange} aria-label="Folder" className="flex flex-col gap-3">
            <p className={FormStyles.LABEL}>Folder</p>
            <div className="flex flex-col gap-2">
              <label className="flex w-fit cursor-pointer items-center gap-2 text-control text-foreground">
                <RadioItem value="container" />
                In the container
              </label>
              {!onMachine && (
                <div className="flex flex-col gap-1.5 pl-6">
                  <input value={inside} onChange={handleInsideChange} autoComplete="off" spellCheck={false} aria-label="Folder in the container" placeholder="/workspace/my-project" aria-invalid={insideProblem ? true : undefined} className={FormStyles.FIELD} />
                  <p className={insideProblem ? FormStyles.PROBLEM : FormStyles.HINT}>{insideProblem ?? `Its absolute path in the container. Only what's in /home/claude and /workspace stays when the container is recreated.`}</p>
                </div>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <label className="flex w-fit cursor-pointer items-center gap-2 text-control text-foreground">
                <RadioItem value="machine" />
                On {machine.name}
              </label>
              {onMachine && mount && (
                <div className="flex flex-col gap-1.5 pl-6">
                  <div className="flex gap-2">
                    <input value={mount.source} onChange={handleSourceChange} autoComplete="off" spellCheck={false} aria-label={`Folder on ${machine.name}`} placeholder={machine.example} aria-invalid={mountProblem ? true : undefined} className={FormStyles.FIELD} />
                    {machine.isLocal && (
                      <button type="button" onClick={handleBrowse} className={DIALOG_BUTTONS.secondary}>
                        Browse…
                      </button>
                    )}
                  </div>
                  <p className={`${mountProblem ? FormStyles.PROBLEM : FormStyles.HINT} [overflow-wrap:anywhere]`}>
                    {mountProblem ?? (mount.source ? `Create project mounts it in the container, at ${mount.target()}, which recreates the container.` : 'Create project mounts it in the container, which recreates the container.')}
                  </p>
                  {folders.isHome(mount) && <HomeWarning container={container} mount={mount} />}
                  {working > 0 && mount.source && !mountProblem && (
                    <Warning>
                      Claude is working in {working} {working === 1 ? 'session' : 'sessions'} on {machine.address}. Recreating the container stops {working === 1 ? 'it' : 'them'}, so you may want to wait until Claude is done.
                    </Warning>
                  )}
                </div>
              )}
            </div>
          </RadioGroup.Root>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
          {mounting && (
            <div className="min-w-0 flex-1 pl-1">
              <BusyLine>Recreating the container…</BusyLine>
            </div>
          )}
          <button type="button" disabled={mounting} onClick={onClose} className={DIALOG_BUTTONS.secondary}>
            Cancel
          </button>
          <button type="submit" disabled={mounting || (onMachine && mount !== undefined && folders.needsYes(mount))} className={DIALOG_BUTTONS.primary}>
            Create project
          </button>
        </div>
      </form>
    </DemoDialog>
  );
}

// A warning under a field, in 12px after an amber triangle.
interface WarningProps {
  children: ReactNode;
}

function Warning({ children }: WarningProps) {
  return (
    <p className="flex items-start gap-2 text-small-relaxed text-foreground">
      <DangerTriangle size={14} aria-hidden="true" className="mt-[3px] shrink-0 text-caution" />
      <span>{children}</span>
    </p>
  );
}

function ignore() {}
