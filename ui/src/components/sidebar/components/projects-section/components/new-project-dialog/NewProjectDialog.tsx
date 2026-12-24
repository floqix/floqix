import { useEffect, useId, useLayoutEffect, useRef, useState, type ChangeEvent, type FormEvent, type RefObject } from 'react';
import { Dialog, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import type { Host, Project } from '@/lib/bridge';
import { FeaturesInDevelopment } from '@/services/features-in-development/featuresInDevelopment';
import { AddHostStep } from './components/add-host-step/AddHostStep';
import { AddLinuxHostStep } from './components/add-linux-host-step/AddLinuxHostStep';
import { ContainerPlaceList, type ContainerPlace } from './components/ContainerPlaceList';
import { HostKindList } from './components/HostKindList';
import { MachineList } from './components/MachineList';
import { HostFolder } from './lib/hostFolder';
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

// The folder a project in the app's container works in, which the container keeps in a
// volume of its own, so its files stay when the container is recreated (see "Building and
// starting it" in host/CLAUDE.md, at the repository's root).
const CONTAINER_FOLDER = '/workspace';

// The look of the dialog's fields: a 32px field with 8px corners, no edge until it's wrong,
// then red, and a 2% near-black fill, with 14px near-black text and grey placeholder; its
// label above it in 13px semibold near-black, 8px away; and under it a hint in 12px grey,
// or what's wrong in 12px red. Kept whole for Tailwind to find.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';
const LABEL = 'text-control font-semibold text-foreground';
const HINT = 'text-small-relaxed text-muted-foreground';
const PROBLEM = 'text-small-relaxed text-destructive';

// What a step holds, under the title: a column that keeps to the dialog's height, fading in
// over 150ms when the dialog goes on to it, as it doesn't when it opens on it. Kept whole
// for Tailwind to find.
const STEP = 'flex min-h-0 flex-col';
const STEP_FADING_IN = 'flex min-h-0 flex-col animate-in fade-in-0 duration-150 motion-reduce:animate-none';

// Where the dialog is: where the project's sessions run (machine), which kind of host to
// add for them (kind), where a container to add runs (place), adding it there (container),
// adding a Linux host (linux-host), or the project's name and, on the local machine or a
// Linux host, its folder (project).
type Step = 'machine' | 'kind' | 'place' | 'container' | 'linux-host' | 'project';

// The dialog the Projects heading's + opens, while open is set, to add a project, in steps,
// as the user picked in design reviews. It starts with where the project's sessions run
// (MachineList): Local machine, one of the hosts (hosts), or Add a container or host, which
// asks which kind to add (HostKindList): a container, which asks whether it runs on the
// local machine or a remote host (ContainerPlaceList), and goes on to setting it up there
// (AddHostStep); or an SSH host, which goes on to setting a Linux host up
// (AddLinuxHostStep). The real setup over SSH isn't built yet, so that step plays a mock of
// it (see HostSetupRuns), and says so under its title. Once either has reached the host and
// added it, it's picked, and the step goes on to the project there. Picking a machine goes
// on to the project's name, and on the local machine or a Linux host the folder it's in.
// While there's nowhere to run it but the local machine, as no host has been added and
// Containers and hosts is off (see FeaturesInDevelopment.HOSTS), it opens straight on the
// name and folder, as it asks nothing of the machine. It opens on the name on the host
// whose ID is initialHostId when it opens from that host's row.
//
// On the local machine, the folder is typed in or picked with Browse…, which opens the
// system's folder picker (see NewProjectDialog.main.ts) and, while the name is empty, names
// the project after the folder. In a container, the dialog is titled New project on the
// container, and asks for no folder, as the user asked: the project works in /workspace
// there (CONTAINER_FOLDER). On a Linux host, it's titled New project on the host, and takes
// the folder's absolute path there, typed in, as the app can't browse the host (see
// HostFolder). A host Add a container or Add a host reaches goes to onAddHost at once, as
// the step says, and is picked.
//
// Create project, or Enter in a field, checks there's a name, on the local machine that the
// folder is there, and on a Linux host that it's an absolute path, and then hands the
// project to onCreate({ name, path, hostId }), path being the folder's absolute path and
// hostId the host's ID, or none for the local machine; otherwise it says under the field
// what's wrong, until that field changes. A step after where it runs has a back arrow
// before its title, as a dialog over another has (see Dialog), which goes back a step,
// keeping the name, as Escape and a click outside do, and Back in Add a container or Add a
// host: from setting a container up to where it runs, from there and from Add a host to
// which kind to add, and from the others to where the project runs. Once Add a container
// has added its container, there's nothing to go back from, so the arrow goes, and Escape
// closes the dialog. Cancel, the ✕, and Escape or a click outside on the first step close
// it through onOpenChange(false), and setting up what hasn't been added stops with it. The
// keyboard goes to the first row or field of each step as it shows. Once it has handed over
// a project, which starts with a session of its own (see Sessions), focus goes to that
// session's text box as it closes, as the user asked, rather than back to the + that opened
// it; when it closes without one after it has added a host, focus goes to focusOnHostAdded,
// that host's row in the sidebar.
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
  focusOnHostAdded?: RefObject<HTMLElement | null>;
  onOpenChange: (open: boolean) => void;
  onCreate: (project: Pick<Project, 'name' | 'path' | 'hostId'>) => void;
  onAddHost: (host: Pick<Host, 'name' | 'address' | 'reach' | 'linux'>) => Host;
}

export function NewProjectDialog({ open, hosts, initialHostId, focusOnHostAdded, onOpenChange, onCreate, onAddHost }: NewProjectDialogProps) {
  const features = FeaturesInDevelopment.useFeaturesInDevelopment();
  const canAddHost = features.isOn(FeaturesInDevelopment.HOSTS.id);
  // Whether it asks where the project's sessions run: while there's anywhere to run them
  // but the local machine.
  const asksWhere = hosts.length > 0 || canAddHost;
  const [step, setStep] = useState<Step>('project');
  // Whether it has gone on from the step it opened on, which then fades in.
  const [stepped, setStepped] = useState(false);
  // Where the container that Add a container sets up runs, and whether it has been added.
  const [place, setPlace] = useState<ContainerPlace>('local');
  const [containerAdded, setContainerAdded] = useState(false);
  // The host the project is on, by its ID, or undefined for the local machine.
  const [hostId, setHostId] = useState<number | undefined>(undefined);
  const [name, setName] = useState('');
  const [folder, setFolder] = useState('');
  // What's wrong with what was given, by field: { name, folder }, either one or neither.
  const [problems, setProblems] = useState<Problems>({});
  const [checking, setChecking] = useState(false);
  // Whether it has handed over a project, which sends focus to the project's first
  // session as it closes (see above).
  const [created, setCreated] = useState(false);
  // The host Add a container or Add a host added while it was open, if any, which focus
  // goes to should it close without a project.
  const [addedHostId, setAddedHostId] = useState<number | undefined>(undefined);
  const firstMachineRef = useRef<HTMLButtonElement>(null);
  const firstKindRef = useRef<HTMLButtonElement>(null);
  const firstPlaceRef = useRef<HTMLButtonElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const linuxAddressRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const nameId = useId();
  const folderId = useId();
  const host = hosts.find((each) => each.id === hostId);
  // Whether the step it's on goes back to one before it (see above).
  const goesBack = asksWhere && step !== 'machine' && !containerAdded;

  // Empty each time it opens, before it shows.
  useLayoutEffect(() => {
    if (!open) return;
    setStep(initialHostId === undefined && asksWhere ? 'machine' : 'project');
    setStepped(false);
    setContainerAdded(false);
    setHostId(initialHostId);
    setName('');
    setFolder('');
    setProblems({});
    setChecking(false);
    setCreated(false);
    setAddedHostId(undefined);
  }, [open]);

  // As it goes on to another step, the keyboard goes to that step's first row or field.
  useEffect(() => {
    if (open) firstOfStep().current?.focus();
  }, [step]);

  // The first row, tile or field of the step it's on: Local machine, Container, Local
  // machine again for the container, the address of a remote host or of a host, or the
  // name. Setting a container up on the local machine asks for nothing at first, and has
  // none.
  function firstOfStep(): RefObject<HTMLElement | null> {
    if (step === 'machine') return firstMachineRef;
    if (step === 'kind') return firstKindRef;
    if (step === 'place') return firstPlaceRef;
    if (step === 'container') return addressRef;
    if (step === 'linux-host') return linuxAddressRef;
    return nameRef;
  }

  // The step that the one it's on goes back to.
  function stepBefore(): Step {
    if (step === 'container') return 'place';
    if (step === 'place' || step === 'linux-host') return 'kind';
    return 'machine';
  }

  function goTo(next: Step) {
    setStep(next);
    setStepped(true);
    setContainerAdded(false);
  }

  function close() {
    onOpenChange(false);
  }

  // Escape, a click outside and the back arrow go back a step, or close the dialog when
  // there's none to go back to.
  function handleOpenChange(next: boolean) {
    if (!next && goesBack) goTo(stepBefore());
    else onOpenChange(next);
  }

  // A folder on one machine means nothing on another, so it goes with the machine.
  function pickMachine(next: number | undefined) {
    if (next === hostId) return;
    setHostId(next);
    setFolder('');
    setProblems(({ folder: _, ...rest }) => rest);
  }

  function handlePick(next: number | undefined) {
    pickMachine(next);
    goTo('project');
  }

  function handleAddHost() {
    goTo('kind');
  }

  function handleAddContainer() {
    goTo('place');
  }

  function handlePickPlace(next: ContainerPlace) {
    setPlace(next);
    goTo('container');
  }

  function handleAddSshHost() {
    goTo('linux-host');
  }

  function handleBack() {
    goTo(stepBefore());
  }

  // A host Add a container or Add a host has reached is added at once, and picked, so it
  // stays added however the dialog goes on.
  function handleHostAdded(reached: Pick<Host, 'name' | 'address' | 'reach' | 'linux'>) {
    const added = onAddHost(reached);
    setAddedHostId(added.id);
    pickMachine(added.id);
    return added;
  }

  function handleContainerAdded(reached: Pick<Host, 'name' | 'address' | 'reach'>) {
    setContainerAdded(true);
    return handleHostAdded(reached);
  }

  function handleHostContinue() {
    goTo('project');
  }

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value);
    setProblems(({ name: _, ...rest }) => rest);
  }

  function handleFolderChange(event: ChangeEvent<HTMLInputElement>) {
    setFolder(event.target.value);
    setProblems(({ folder: _, ...rest }) => rest);
  }

  async function handleBrowse() {
    const chosen = await window.projects.chooseFolder(folder);
    if (!chosen) return;
    setFolder(chosen);
    setProblems(({ folder: _, ...rest }) => rest);
    if (!name.trim()) setName(folderName(chosen));
  }

  // A project in a container works in /workspace there, so a folder is asked for only on
  // the local machine, where it must be there, and on a Linux host, where it must be an
  // absolute path, as the app can't look there yet.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (checking) return;
    const trimmed = name.trim();
    const next: Problems = {};
    if (!trimmed) next.name = 'Give the project a name.';
    let path = CONTAINER_FOLDER;
    if (!host) {
      setChecking(true);
      const found = await window.projects.checkFolder(folder);
      setChecking(false);
      if (found.error !== undefined) next.folder = found.error;
      else path = found.path;
    } else if (host.linux) {
      const found = HostFolder.check(folder, host.name);
      if (found.error !== undefined) next.folder = found.error;
      else path = found.path;
    }
    setProblems(next);
    if (next.name || next.folder) return;
    setCreated(true);
    onCreate(host ? { name: trimmed, path, hostId: host.id } : { name: trimmed, path });
  }

  let title = host ? `New project on ${host.name}` : 'New project';
  let description = 'Its sessions work in its folder, as if Claude Code were started there.';
  if (host?.linux) description = `Its sessions run on ${host.name}, as ${host.linux.user}, in its folder there.`;
  else if (host) description = `Its sessions run in the container on ${host.name}, in ${CONTAINER_FOLDER}.`;
  if (step === 'machine') {
    title = 'New project';
    description = 'Its sessions run in Floqix on your local machine, or in a container or on a host you add.';
  } else if (step === 'kind') {
    title = 'Add a container or host';
    description = 'How the app runs Claude there. You pick once, for each one you add.';
  } else if (step === 'place') {
    title = 'Add a container';
    description = 'Where should it run?';
  } else if (step === 'container') {
    title = 'Add a container';
    description = place === 'local' ? 'The app starts it with Docker. You only sign Claude in.' : 'You run one command on the host and sign Claude in. The app does the rest.';
  } else if (step === 'linux-host') {
    title = 'Add a host';
    description =
      "A Linux host you reach over SSH, where Claude runs as you, with its own tools and files. Setup isn't built yet: this only shows how it will go, and changes nothing on the host. Sessions can't run there yet.";
  }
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
      {(step === 'machine' || step === 'kind' || step === 'place') && (
        <div key={step} className={stepLook}>
          {step === 'machine' && <MachineList hosts={hosts} canAddHost={canAddHost} firstRef={firstMachineRef} onPick={handlePick} onAddHost={handleAddHost} />}
          {step === 'kind' && <HostKindList firstRef={firstKindRef} onAddContainer={handleAddContainer} onAddSshHost={handleAddSshHost} />}
          {step === 'place' && <ContainerPlaceList firstRef={firstPlaceRef} onPick={handlePickPlace} />}
          <div className="flex shrink-0 items-center justify-end gap-2 p-4 pt-3">
            <button type="button" onClick={close} className={DIALOG_BUTTONS.secondary}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {step === 'container' && (
        <div key="container" className={stepLook}>
          <AddHostStep place={place} addressRef={addressRef} onBack={handleBack} onAdd={handleContainerAdded} onContinue={handleHostContinue} />
        </div>
      )}
      {step === 'linux-host' && (
        <div key="linux-host" className={stepLook}>
          <AddLinuxHostStep addressRef={linuxAddressRef} onBack={handleBack} onAdd={handleHostAdded} onContinue={handleHostContinue} />
        </div>
      )}
      {step === 'project' && (
        <form key="project" onSubmit={handleSubmit} noValidate className={stepLook}>
          <div className="flex min-h-0 flex-col gap-5 overflow-y-auto px-5 pt-1 pb-2">
            <div className="flex flex-col gap-2">
              <label htmlFor={nameId} className={LABEL}>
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
                className={FIELD}
              />
              {problems.name && (
                <p id={`${nameId}-problem`} className={PROBLEM}>
                  {problems.name}
                </p>
              )}
            </div>
            {(!host || host.linux) && (
              <div className="flex flex-col gap-2">
                <label htmlFor={folderId} className={LABEL}>
                  Folder
                </label>
                <div className="flex gap-2">
                  <input
                    id={folderId}
                    value={folder}
                    onChange={handleFolderChange}
                    autoComplete="off"
                    spellCheck={false}
                    placeholder={host ? HOST_FOLDER_EXAMPLE : FOLDER_EXAMPLE}
                    aria-invalid={problems.folder ? true : undefined}
                    aria-describedby={`${folderId}-note`}
                    className={FIELD}
                  />
                  {!host && (
                    <button type="button" onClick={handleBrowse} className={DIALOG_BUTTONS.secondary}>
                      Browse…
                    </button>
                  )}
                </div>
                <p id={`${folderId}-note`} className={problems.folder ? PROBLEM : HINT}>
                  {problems.folder ?? (host ? `Its absolute path on ${host.name}, such as a repository you work in there.` : 'A folder that is already there, such as a repository you work in.')}
                </p>
              </div>
            )}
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
