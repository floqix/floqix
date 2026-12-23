import { useEffect, useId, useLayoutEffect, useRef, useState, type ChangeEvent, type FormEvent, type RefObject } from 'react';
import { Dialog, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import type { Host, Project } from '@/lib/bridge';
import { FeaturesInDevelopment } from '@/services/features-in-development/featuresInDevelopment';
import { AddHostStep } from './components/add-host-step/AddHostStep';
import { MachineList } from './components/MachineList';
import type { Problems } from './lib/Problems';

// The longest name a project takes, in characters, as long as a tab's (see RenameField).
const MAX_NAME = 100;

// A folder's own name, the last part of its path: "website" for C:\code\website.
function folderName(folder: string) {
  return folder.split(/[\\/]+/).filter(Boolean).pop() ?? '';
}

// An example of a folder's full path on this system, to show in the empty field.
const FOLDER_EXAMPLE = window.appWindow?.platform === 'win32' ? 'C:\\Users\\you\\code\\my-project' : '/Users/you/code/my-project';

// The folder a project in the app's container works in, which the container keeps in a
// volume of its own, so its files stay when the container is made again (see "Building
// and starting it" in host/CLAUDE.md, at the repository's root).
const CONTAINER_FOLDER = '/workspace';

// The look of the popup's fields: a 32px field with 8px corners, no edge until it's
// wrong, then red, and a 2% near-black fill, with 14px near-black text and grey
// placeholder; its label above it in 13px semibold near-black, 8px away; and under it a
// hint in 12px grey, or what's wrong in 12px red. Kept whole for Tailwind to find.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';
const LABEL = 'text-control font-semibold text-foreground';
const HINT = 'text-small-relaxed text-muted-foreground';
const PROBLEM = 'text-small-relaxed text-destructive';

// What a step holds, under the title: a column that keeps to the popup's height, fading
// in over 150ms when the popup goes on to it, as it doesn't when it opens on it. Kept
// whole for Tailwind to find.
const STEP = 'flex min-h-0 flex-col';
const STEP_FADING_IN = 'flex min-h-0 flex-col animate-in fade-in-0 duration-150 motion-reduce:animate-none';

// Where the popup is: where the project's sessions run (machine), adding a container for
// them (container), or the project's name and, on this computer, its folder (project).
type Step = 'machine' | 'container' | 'project';

// The popup the Projects heading's + opens, while open is set, to add a project, in steps,
// as the user picked in a design review. It starts with where the project's sessions run
// (MachineList): This computer, the app's container on one of the hosts (hosts), or Add a
// container, which goes on to adding one (AddHostStep), and once that has reached the
// container, on to the project in it, as if it had been picked. Picking a machine goes on
// to the project's name, and on this computer the folder it's in. While there's nowhere to
// run it but this computer, as no container has been added and Containers is off (see
// FeaturesInDevelopment.HOSTS), it opens straight on the name and folder, as it asks
// nothing of the machine. It opens on the name in the container on the host numbered
// initialHostId when it opens from that container's row.
//
// On this computer, the folder is typed in or picked with Browse…, which opens the
// system's folder picker (see NewProjectDialog.main.ts) and, while the name is empty,
// names the project after the folder. In a container, the popup is titled New project on
// the container, and asks for no folder, as the user asked: the project works in
// /workspace there (CONTAINER_FOLDER). A container Add a container reaches goes to
// onAddHost at once, as the step says, and is picked.
//
// Create project, or Enter in a field, checks there's a name, and on this computer that
// the folder is there, and then hands the project to onCreate({ name, path, hostId }),
// path being the folder's full path and hostId the host's number, or none for this
// computer; otherwise it says under the field what's wrong, until that field changes. A
// step after where it runs has a back arrow before its title, as a popup over another has
// (see Dialog), which goes back there, keeping the name, as Escape and a click outside do,
// and Back in Add a container. Cancel, the ✕, and Escape or a click outside where it runs
// close it through onOpenChange(false). The keyboard goes to the first row or field of
// each step as it shows. Once it has handed over a project, which starts with a session of
// its own (see Sessions), focus goes to that session's text box as it closes, as the user
// asked, rather than back to the + that opened it; when it closes without one after Add a
// container has added a container, focus goes to focusOnHostAdded, that container's row in
// the sidebar.
//
// It is the app's popup (Dialog), 560px wide, titled New project, or for the container
// step, Add a container. The fields are 20px apart, 20px in from the panel's sides; Cancel
// and the near-black Create project sit at the bottom right, 8px apart, and where its
// sessions run has Cancel alone.
interface NewProjectDialogProps {
  open: boolean;
  hosts: Host[];
  initialHostId?: number;
  focusOnHostAdded?: RefObject<HTMLElement | null>;
  onOpenChange: (open: boolean) => void;
  onCreate: (project: Pick<Project, 'name' | 'path' | 'hostId'>) => void;
  onAddHost: (host: Pick<Host, 'name' | 'address' | 'reach'>) => Host;
}

export function NewProjectDialog({ open, hosts, initialHostId, focusOnHostAdded, onOpenChange, onCreate, onAddHost }: NewProjectDialogProps) {
  const features = FeaturesInDevelopment.useFeaturesInDevelopment();
  const canAddHost = features.isOn(FeaturesInDevelopment.HOSTS.id);
  // Whether it asks where the project's sessions run: while there's anywhere to run them
  // but this computer.
  const asksWhere = hosts.length > 0 || canAddHost;
  const [step, setStep] = useState<Step>('project');
  // Whether it has gone on from the step it opened on, which then fades in.
  const [stepped, setStepped] = useState(false);
  // The host whose container the project is in, by its number, or undefined for this
  // computer.
  const [hostId, setHostId] = useState<number | undefined>(undefined);
  const [name, setName] = useState('');
  const [folder, setFolder] = useState('');
  // What's wrong with what was given, by field: { name, folder }, either one or neither.
  const [problems, setProblems] = useState<Problems>({});
  const [checking, setChecking] = useState(false);
  // Whether it has handed over a project, which sends focus to the project's first
  // session as it closes (see above).
  const [created, setCreated] = useState(false);
  // The host whose container Add a container added while it was open, if any, which
  // focus goes to should it close without a project.
  const [addedHostId, setAddedHostId] = useState<number | undefined>(undefined);
  const firstMachineRef = useRef<HTMLButtonElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const nameId = useId();
  const folderId = useId();
  const host = hosts.find((each) => each.id === hostId);

  // Empty each time it opens, before it shows.
  useLayoutEffect(() => {
    if (!open) return;
    setStep(initialHostId === undefined && asksWhere ? 'machine' : 'project');
    setStepped(false);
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

  // The first row or field of the step it's on: This computer, Existing container's
  // address, or the name.
  function firstOfStep(): RefObject<HTMLElement | null> {
    if (step === 'machine') return firstMachineRef;
    if (step === 'container') return addressRef;
    return nameRef;
  }

  function goTo(next: Step) {
    setStep(next);
    setStepped(true);
  }

  function close() {
    onOpenChange(false);
  }

  // Escape, a click outside and the back arrow go back to where the project's sessions
  // run, from a step after it, and otherwise close the popup.
  function handleOpenChange(next: boolean) {
    if (!next && asksWhere && step !== 'machine') goTo('machine');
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

  function handleAddContainer() {
    goTo('container');
  }

  function handleBack() {
    goTo('machine');
  }

  // A container Add a container has reached is added at once, and picked, so it stays
  // added however the popup goes on.
  function handleHostAdded(reached: Pick<Host, 'name' | 'address' | 'reach'>) {
    const added = onAddHost(reached);
    setAddedHostId(added.id);
    pickMachine(added.id);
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

  // A project in a container works in /workspace there, so only a folder on this computer
  // is asked for, and it must be there.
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
    }
    setProblems(next);
    if (next.name || next.folder) return;
    setCreated(true);
    onCreate(host ? { name: trimmed, path, hostId: host.id } : { name: trimmed, path });
  }

  let title = host ? `New project on ${host.name}` : 'New project';
  let description = host
    ? `Its sessions run in the container on ${host.name}, in ${CONTAINER_FOLDER}.`
    : 'Its sessions work in its folder, as if Claude Code were started there.';
  if (step === 'machine') {
    title = 'New project';
    description = "Its sessions run on this computer, or in the app's container, on this computer or another.";
  } else if (step === 'container') {
    title = 'Add a container';
    description = "The app's container, on this computer or another, for your projects' sessions.";
  }
  const stepLook = stepped ? STEP_FADING_IN : STEP;

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      title={title}
      description={description}
      wide
      back={asksWhere && step !== 'machine'}
      onCloseBoth={close}
      focusOnOpen={firstOfStep()}
      focusPromptOnClose={created}
      focusOnClose={addedHostId !== undefined && !created ? focusOnHostAdded : undefined}
    >
      {step === 'machine' && (
        <div key="machine" className={stepLook}>
          <MachineList hosts={hosts} canAddHost={canAddHost} firstRef={firstMachineRef} onPick={handlePick} onAddHost={handleAddContainer} />
          <div className="flex shrink-0 items-center justify-end gap-2 p-4 pt-3">
            <button type="button" onClick={close} className={DIALOG_BUTTONS.secondary}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {step === 'container' && (
        <div key="container" className={stepLook}>
          <AddHostStep addressRef={addressRef} onBack={handleBack} onAdd={handleHostAdded} onContinue={handleHostContinue} />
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
            {!host && (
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
                    placeholder={FOLDER_EXAMPLE}
                    aria-invalid={problems.folder ? true : undefined}
                    aria-describedby={`${folderId}-note`}
                    className={FIELD}
                  />
                  <button type="button" onClick={handleBrowse} className={DIALOG_BUTTONS.secondary}>
                    Browse…
                  </button>
                </div>
                <p id={`${folderId}-note`} className={problems.folder ? PROBLEM : HINT}>
                  {problems.folder ?? 'A folder that is already there, such as a repository you work in.'}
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
