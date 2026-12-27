import { useEffect, useId, useLayoutEffect, useRef, useState, type ChangeEvent, type FormEvent, type createRef } from 'react';
import { flushSync } from 'react-dom';
import { Dialog, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { FormStyles } from '@/components/common/lib/formStyles';
import { ProjectAdvancedSection } from '@/components/project-advanced-section/ProjectAdvancedSection';
import { LimitDraft } from '@/components/project-advanced-section/lib/limitDraft';
import type { Host, NewHost, NewProject } from '@/lib/bridge';
import { FeaturesInDevelopment } from '@/services/features-in-development/featuresInDevelopment';
import { AddHostStep } from './components/AddHostStep';
import { HostKindList } from './components/host-kind-list/HostKindList';
import type { NewProjectStep } from './lib/new-project-steps/newProjectStep';
import { NewProjectSteps } from './lib/new-project-steps/newProjectSteps';
import { MachineList } from './components/MachineList';
import type { Problems } from './lib/Problems';

// The longest name a project takes, in characters, as long as a tab's (see RenameField).
const MAX_NAME = 100;

// A folder's own name, the last part of its path: "website" for C:\code\website.
function folderName(folder: string) {
  return folder.split(/[\\/]+/).filter(Boolean).pop() ?? '';
}

// An example of a folder's absolute path on this system, to show in the empty field.
const FOLDER_EXAMPLE = window.appWindow?.platform === 'win32' ? 'C:\\Users\\you\\code\\my-project' : '/Users/you/code/my-project';

// An example of a folder's absolute path on a Linux host, to show in the empty field.
const HOST_FOLDER_EXAMPLE = '/home/you/code/my-project';


// What a step holds, under the title: a column that keeps to the dialog's height, fading in
// over 150ms when the dialog goes on to it, as it doesn't when it opens on it. Kept whole
// for Tailwind to find.
const STEP = 'flex min-h-0 flex-col';
const STEP_FADING_IN = 'flex min-h-0 flex-col animate-in fade-in-0 duration-150 motion-reduce:animate-none';


// The dialog the Projects heading's + opens, while open is set, to add a project, in steps,
// as the user picked in design reviews. It starts with where the project's sessions run
// (MachineList): Local machine, one of the hosts (hosts), or Add a container or host, which
// asks which kind to add (HostKindList), a container or an SSH host, either of which goes
// straight on to setting it up at the address you give, as the user asked (AddHostStep). Once
// that has reached the host and added it, it's picked, and the step goes on to the project
// there. Picking a machine goes on to the project's name, and on the local machine or an SSH
// host the folder it's in. While there's nowhere to run it but the local machine, as no host
// has been added and Containers and hosts is off (see FeaturesInDevelopment.HOSTS), it opens
// straight on the name and folder, as it asks nothing
// of the machine. It opens on the name on the host whose ID is initialHostId when it opens
// from that host's row. As the Hosts page opens it, it starts on which kind of host to add,
// or on the local machine's project (toAddHost, onLocalMachine), with no step before it to go back to.
//
// On the local machine, the folder is typed in or picked with Browse…, which opens the
// system's folder picker (see NewProjectDialog.main.ts) and, while the name is empty, names
// the project after the folder. In a container, the dialog is titled New project on the
// container, and asks for no folder, as the user asked: the project works in /workspace
// there (NewProjectSteps.CONTAINER_FOLDER). On a Linux host, it's titled New project on the host, and takes
// the folder's absolute path there, typed in, as the app can't browse the host, which the
// host server says is there (see HostFolder). Under them, as Project settings has it, comes
// Advanced, collapsed, with the limit on the project's concurrent sessions
// (ProjectAdvancedSection), so a project can be made with all its settings can change. A
// host Add a container or Add a host reaches goes to onAddHost at once, as the step says,
// and is picked.
//
// Create project, or Enter in a field, checks there's a name, on the local machine or a
// Linux host that the folder is there, as claude can't start in one that isn't, and that
// the limit can be saved, and then hands the project to onCreate({ name, path, hostId,
// maxConcurrentSessions }), path being the folder's absolute path, hostId the host's ID,
// or none for the local machine, and maxConcurrentSessions the limit, or none; otherwise it
// says under the field what's wrong, until that field changes, with Advanced expanded for
// the limit and the cursor in the first field that's wrong. A step after where it runs has a back arrow
// before its title, as a dialog over another has (see Dialog), which goes back to the step
// you came from, as you left it, as Escape and a click outside do, and Back in Add a
// container or Add a host. Opened on the name from a host's row, it goes back to where
// the project runs. Once Add a container or Add a host has added one, that step has nothing
// to go back to, so its arrow goes, and Escape closes the dialog; the project's step after
// it still goes back to it. Cancel, the ✕, and Escape or a click outside on the first step
// close it through onOpenChange(false), and setting up what hasn't been added stops with it. The keyboard goes to the first row or field of each
// step as it shows. Once it has handed over a project, which starts with a session of its
// own (see Sessions), focus goes to that session's text box as it closes, as the user
// asked, rather than back to the + that opened it; when it closes without one after it has
// added a host, focus goes to focusOnHostAdded, that host's row in the sidebar.
//
// It is the app's dialog (Dialog), 560px wide, titled New project, or for the steps that
// add a host, Add a container or host, then Add a container or Add a host. The fields are
// 20px apart, 20px in from the panel's sides; Cancel and the near-black Create project sit
// at the bottom right, 8px apart, and the steps that only ask you to pick have Cancel
// alone.
interface NewProjectDialogProps {
  open: boolean;
  hosts: Host[];
  initialHostId?: number;
  toAddHost?: boolean;
  onLocalMachine?: boolean;
  focusOnHostAdded?: ReturnType<typeof createRef<HTMLElement>>;
  onOpenChange: (open: boolean) => void;
  onCreate: (project: NewProject) => void;
  onAddHost: (host: NewHost) => Host;
}

export function NewProjectDialog({ open, hosts, initialHostId, toAddHost = false, onLocalMachine = false, focusOnHostAdded, onOpenChange, onCreate, onAddHost }: NewProjectDialogProps) {
  const features = FeaturesInDevelopment.useFeaturesInDevelopment();
  const canAddHost = features.isOn(FeaturesInDevelopment.HOSTS.id);
  // Whether it asks where the project's sessions run: while there's anywhere to run them
  // but the local machine.
  const asksWhere = hosts.length > 0 || canAddHost;
  const [step, setStep] = useState<NewProjectStep>(NewProjectSteps.PROJECT);
  // Whether it has gone on from the step it opened on, which then fades in.
  const [stepped, setStepped] = useState(false);
  // The steps it came through to the one it's on, the latest last, which it goes back through.
  const [stepsBefore, setStepsBefore] = useState<NewProjectStep[]>([]);
  // The host the project is on, by its ID, or undefined for the local machine.
  const [hostId, setHostId] = useState<number>();
  const [name, setName] = useState('');
  const [folder, setFolder] = useState('');
  // What's wrong with what was given, by field: { name, folder }, either one or neither.
  const [problems, setProblems] = useState<Problems>({});
  const [limit, setLimit] = useState(() => LimitDraft.of(undefined));
  const [advancedOpen, setAdvancedOpen] = useState(false);
  // Whether Create project found a limit it can't save, until it changes.
  const [limitWrong, setLimitWrong] = useState(false);
  const [checking, setChecking] = useState(false);
  // Whether it has handed over a project, which sends focus to the project's first
  // session as it closes (see above).
  const [created, setCreated] = useState(false);
  // The host Add a container or Add a host added while it was open, if any, which focus
  // goes to should it close without a project.
  const [addedHostId, setAddedHostId] = useState<number>();
  const firstMachineRef = useRef<HTMLButtonElement>(null);
  const firstKindRef = useRef<HTMLButtonElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const folderRef = useRef<HTMLInputElement>(null);
  const numberRef = useRef<HTMLInputElement>(null);
  const nameId = useId();
  const folderId = useId();
  const host = hosts.find((each) => each.id === hostId);
  // Whether the step it's on goes back to one before it (see above).
  const goesBack = stepsBefore.length > 0 && (step === NewProjectSteps.PROJECT || addedHostId === undefined);

  // Empty each time it opens, before it shows.
  useLayoutEffect(() => {
    if (!open) return;
    const initialStep = toAddHost ? NewProjectSteps.KIND : onLocalMachine ? NewProjectSteps.PROJECT : undefined;
    setStep(initialStep ?? (initialHostId === undefined && asksWhere ? NewProjectSteps.MACHINE : NewProjectSteps.PROJECT));
    setStepsBefore(initialStep === undefined && initialHostId !== undefined && asksWhere ? [NewProjectSteps.MACHINE] : []);
    setStepped(false);
    setHostId(initialHostId);
    setName('');
    setFolder('');
    setProblems({});
    setLimit(LimitDraft.of(undefined));
    setAdvancedOpen(false);
    setLimitWrong(false);
    setChecking(false);
    setCreated(false);
    setAddedHostId(undefined);
  }, [open]);

  // As it goes on to another step, the keyboard goes to that step's first row or field.
  useEffect(() => {
    if (open) firstOfStep().current?.focus();
  }, [step]);

  // The first row, tile or field of the step it's on: Local machine, Container, the address
  // of the host being added, or the name.
  function firstOfStep(): ReturnType<typeof createRef<HTMLElement>> {
    if (step === NewProjectSteps.MACHINE) return firstMachineRef;
    if (step === NewProjectSteps.KIND) return firstKindRef;
    if (step === NewProjectSteps.PROJECT) return nameRef;
    return addressRef;
  }

  // Whether it's on the step given, or came through it to the one it's on, and so can go
  // back to it.
  function isOpen(each: NewProjectStep) {
    return step === each || stepsBefore.includes(each);
  }

  function goTo(next: NewProjectStep) {
    setStepsBefore([...stepsBefore, step]);
    setStep(next);
    setStepped(true);
  }

  function goBack() {
    const before = stepsBefore.at(-1);
    if (before === undefined) return;
    setStepsBefore(stepsBefore.slice(0, -1));
    setStep(before);
    setStepped(true);
  }

  function close() {
    onOpenChange(false);
  }

  // Escape, a click outside and the back arrow go back a step, or close the dialog when
  // there's none to go back to.
  function handleOpenChange(next: boolean) {
    if (!next && goesBack) goBack();
    else onOpenChange(next);
  }

  // A folder on one machine means nothing on another, so it goes with the machine.
  function pickMachine(next?: number) {
    if (next === hostId) return;
    setHostId(next);
    setFolder('');
    setProblems(({ folder: _, ...rest }) => rest);
  }

  function handlePick(next?: number) {
    pickMachine(next);
    goTo(NewProjectSteps.PROJECT);
  }

  function handleAddHost() {
    goTo(NewProjectSteps.KIND);
  }

  function handleAddContainer() {
    goTo(NewProjectSteps.CONTAINER);
  }

  function handleAddSshHost() {
    goTo(NewProjectSteps.SSH_HOST);
  }

  function handleBack() {
    goBack();
  }

  // A host Add a container or Add a host has reached is added at once, and picked, so it
  // stays added however the dialog goes on.
  function handleHostAdded(reached: NewHost) {
    const added = onAddHost(reached);
    setAddedHostId(added.id);
    pickMachine(added.id);
    return added;
  }

  function handleHostContinue() {
    goTo(NewProjectSteps.PROJECT);
  }

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value);
    setProblems(({ name: _, ...rest }) => rest);
  }

  function handleFolderChange(event: ChangeEvent<HTMLInputElement>) {
    setFolder(event.target.value);
    setProblems(({ folder: _, ...rest }) => rest);
  }

  function handleAdvancedToggle() {
    setAdvancedOpen(!advancedOpen);
  }

  function handleLimitChange(next: LimitDraft) {
    setLimit(next);
    setLimitWrong(false);
  }

  async function handleBrowse() {
    const chosen = await window.projects.chooseFolder(folder);
    if (!chosen) return;
    setFolder(chosen);
    setProblems(({ folder: _, ...rest }) => rest);
    if (!name.trim()) setName(folderName(chosen));
  }

  // A project in a container works in /workspace there, so a folder is asked for only on
  // the local machine and on a Linux host, where it must be there.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (checking) return;
    const trimmed = name.trim();
    const next: Problems = {};
    if (!trimmed) next.name = 'Give the project a name.';
    let path = NewProjectSteps.CONTAINER_FOLDER;
    if (!host || host.linux) {
      setChecking(true);
      const found = host ? await window.projects.checkHostFolder(folder, host.id, host.name) : await window.projects.checkFolder(folder);
      setChecking(false);
      if (found.error !== undefined) next.folder = found.error;
      else path = found.path;
    }
    const wrong = !limit.canSave();
    if (!next.name && !next.folder && !wrong) {
      setProblems(next);
      setCreated(true);
      const maxConcurrentSessions = limit.limit();
      onCreate({ name: trimmed, path, ...(host && { hostId: host.id }), ...(maxConcurrentSessions !== undefined && { maxConcurrentSessions }) });
      return;
    }
    // Drawn at once, so the number field is there to focus.
    flushSync(() => {
      setProblems(next);
      setLimitWrong(wrong);
      if (wrong) setAdvancedOpen(true);
    });
    const field = next.name ? nameRef.current : next.folder ? folderRef.current : numberRef.current;
    field?.focus();
    field?.select();
  }

  const title = step.title(host);
  const description = step.description(host);
  // The kind of host being added, or just added, if any.
  const adding = NewProjectSteps.ADDING_HOST.find(isOpen);
  const stepLook = stepped ? STEP_FADING_IN : STEP;

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      title={title}
      description={description}
      wide
      back={goesBack}
      onCloseBoth={close}
      focusOnOpen={firstOfStep()}
      focusPromptOnClose={created}
      focusOnClose={addedHostId !== undefined && !created ? focusOnHostAdded : undefined}
    >
      {(step === NewProjectSteps.MACHINE || step === NewProjectSteps.KIND) && (
        <div key={step.key} className={stepLook}>
          {step === NewProjectSteps.MACHINE && <MachineList hosts={hosts} canAddHost={canAddHost} firstRef={firstMachineRef} onPick={handlePick} onAddHost={handleAddHost} />}
          {step === NewProjectSteps.KIND && <HostKindList firstRef={firstKindRef} onAddContainer={handleAddContainer} onAddSshHost={handleAddSshHost} />}
          <div className="flex shrink-0 items-center justify-end gap-2 p-4 pt-3">
            <button type="button" onClick={close} className={DIALOG_BUTTONS.secondary}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {/* Adding a container or host stays, hidden, while the project's step after it shows, so
          going back finds it as you left it. */}
      {adding && (
        <div key={adding.key} hidden={step !== adding} className={stepLook}>
          <AddHostStep kind={adding.kind} addressRef={addressRef} onBack={handleBack} onAdd={handleHostAdded} onContinue={handleHostContinue} />
        </div>
      )}
      {step === NewProjectSteps.PROJECT && (
        <form key="project" onSubmit={handleSubmit} noValidate className={stepLook}>
          <div className="flex min-h-0 flex-col gap-5 overflow-y-auto px-5 pt-1 pb-2">
            <div className="flex flex-col gap-2">
              <label htmlFor={nameId} className={FormStyles.LABEL}>
                Name
              </label>
              <input
                ref={nameRef}
                id={nameId}
                value={name}
                onChange={handleNameChange}
                maxLength={MAX_NAME}
                autoComplete="off"
                spellCheck={false}
                placeholder="My project"
                aria-invalid={problems.name ? true : undefined}
                aria-describedby={problems.name ? `${nameId}-problem` : undefined}
                className={FormStyles.FIELD}
              />
              {problems.name && (
                <p id={`${nameId}-problem`} className={FormStyles.PROBLEM}>
                  {problems.name}
                </p>
              )}
            </div>
            {(!host || host.linux) && (
              <div className="flex flex-col gap-2">
                <label htmlFor={folderId} className={FormStyles.LABEL}>
                  Folder
                </label>
                <div className="flex gap-2">
                  <input
                    ref={folderRef}
                    id={folderId}
                    value={folder}
                    onChange={handleFolderChange}
                    autoComplete="off"
                    spellCheck={false}
                    placeholder={host ? HOST_FOLDER_EXAMPLE : FOLDER_EXAMPLE}
                    aria-invalid={problems.folder ? true : undefined}
                    aria-describedby={`${folderId}-note`}
                    className={FormStyles.FIELD}
                  />
                  {!host && (
                    <button type="button" onClick={handleBrowse} className={DIALOG_BUTTONS.secondary}>
                      Browse…
                    </button>
                  )}
                </div>
                <p id={`${folderId}-note`} className={problems.folder ? FormStyles.PROBLEM : FormStyles.HINT}>
                  {problems.folder ?? (host ? `Its absolute path on ${host.name}, such as a repository you work in there.` : 'A folder that is already there, such as a repository you work in.')}
                </p>
              </div>
            )}
            <ProjectAdvancedSection
              open={advancedOpen}
              limit={limit}
              wrong={limitWrong}
              numberRef={numberRef}
              onToggle={handleAdvancedToggle}
              onLimitChange={handleLimitChange}
            />
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
            <button type="button" onClick={close} className={DIALOG_BUTTONS.secondary}>
              Cancel
            </button>
            <button type="submit" disabled={checking} className={DIALOG_BUTTONS.primary}>
              Create project
            </button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
