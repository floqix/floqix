import { useId, useLayoutEffect, useRef, useState, type ChangeEvent, type FormEvent, type RefObject } from 'react';
import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import type { Host, Project } from '@/lib/bridge';
import { AddHostDialog } from './components/add-host-dialog/AddHostDialog';
import { MachineSelect } from './components/MachineSelect';
import type { Problems } from './lib/Problems';

// The longest name a project takes, in characters, as long as a tab's (see RenameField).
const MAX_NAME = 100;

// A folder's own name, the last part of its path: "website" for C:\code\website.
function folderName(folder: string) {
  return folder.split(/[\\/]+/).filter(Boolean).pop() ?? '';
}

// An example of a folder's full path on this system, to show in the empty field.
const FOLDER_EXAMPLE = window.appWindow?.platform === 'win32' ? 'C:\\Users\\you\\code\\my-project' : '/Users/you/code/my-project';

// An example of a folder's full path on a host, in its container, which runs Linux.
const HOST_FOLDER_EXAMPLE = '/workspace/my-project';

// The look of the popup's fields: a 32px field with 8px corners, no edge until it's
// wrong, then red, and a 2% near-black fill, with 14px near-black text and grey
// placeholder; its label above it in 13px semibold near-black, 8px away; and under it a
// hint in 12px grey, or what's wrong in 12px red. Kept whole for Tailwind to find.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';
const LABEL = 'text-control font-semibold text-foreground';
const HINT = 'text-small-relaxed text-muted-foreground';
const PROBLEM = 'text-small-relaxed text-destructive';

// The popup the Projects heading's + opens, while open is set, to add a project: the
// machine its folder is on (MachineSelect), this computer to start with, or the host
// numbered initialHostId when it opens from that host's row, or one of the other hosts
// (hosts), then its name, and the folder it's in.
//
// On this computer, the folder is typed in or picked with Browse…, which opens the
// system's folder picker (see NewProjectDialog.main.ts) and, while the name is empty,
// names the project after the folder. On a host, the popup is titled New project on the
// host, and the folder is a full path there, typed in, as the app can't look at the
// host's disk yet. Picking Add a host… for the machine opens the Add a host popup
// (AddHostDialog) over this one, which checks that the app can reach the host. Once it
// has, the host goes to onAddHost, and both popups close, as the user asked, with focus
// going to focusOnHostAdded, the host's row in the sidebar.
//
// Create project, or Enter in a field, checks there's a name and that the folder is
// there, or on a host that it's a full path, and then hands the project to
// onCreate({ name, path, hostId }), path being the folder's full path and hostId the
// host's number, or none for this computer; otherwise it says under the field what's
// wrong, until that field changes. Cancel, the ✕, Escape or a click outside close it
// through onOpenChange(false). It opens empty, on this computer, with the name's field
// focused. Once it has handed over a project, which starts with a session of its own
// (see Sessions), focus goes to that session's text box as it closes, as the user
// asked, rather than back to the + that opened it.
//
// It is the app's popup (Dialog), 560px wide, titled New project. Over its fields is the
// Machine row, the label at the left and the button at the right. The fields are 20px
// apart, 20px in from the panel's sides; Cancel and the near-black Create project sit at
// the bottom right, 8px apart.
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
  // The host the project's folder is on, by its number, or undefined for this computer.
  const [hostId, setHostId] = useState<number | undefined>(undefined);
  const [name, setName] = useState('');
  const [folder, setFolder] = useState('');
  // What's wrong with what was given, by field: { name, folder }, either one or neither.
  const [problems, setProblems] = useState<Problems>({});
  const [checking, setChecking] = useState(false);
  // Whether it has handed over a project, which sends focus to the project's first
  // session as it closes (see above).
  const [created, setCreated] = useState(false);
  const [addingHost, setAddingHost] = useState(false);
  // Whether it closed as Add a host added a host, which sends focus to the host's row.
  const [hostAdded, setHostAdded] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const machineId = useId();
  const nameId = useId();
  const folderId = useId();
  const host = hosts.find((each) => each.id === hostId);

  // Empty each time it opens, before it shows.
  useLayoutEffect(() => {
    if (!open) return;
    setHostId(initialHostId);
    setName('');
    setFolder('');
    setProblems({});
    setChecking(false);
    setCreated(false);
    setHostAdded(false);
  }, [open]);

  // A folder on one machine means nothing on another, so it goes with the machine.
  function handleMachineChange(next: number | undefined) {
    setHostId(next);
    setFolder('');
    setProblems(({ folder: _, ...rest }) => rest);
  }

  function handleAddHost(added: Pick<Host, 'name' | 'address' | 'reach'>) {
    setHostAdded(true);
    setAddingHost(false);
    onAddHost(added);
    onOpenChange(false);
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

  // A folder on a host is a full path there, which the app can't check is there yet, so
  // it's taken as it's written. One on this computer must be there.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (checking) return;
    const trimmed = name.trim();
    const next: Problems = {};
    if (!trimmed) next.name = 'Give the project a name.';
    let path = folder.trim();
    if (host) {
      if (!path.startsWith('/')) next.folder = `Write the folder's full path on ${host.name}, starting with /.`;
    } else {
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

  let folderNote = 'A folder that is already there, such as a repository you work in.';
  if (host) folderNote = `Its full path on ${host.name}, in the container.`;

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
        title={host ? `New project on ${host.name}` : 'New project'}
        description={
          host ? `Its sessions run on ${host.name}, in its folder there.` : 'Its sessions work in its folder, as if Claude Code were started there.'
        }
        wide
        focusOnOpen={nameRef}
        focusPromptOnClose={created}
        focusOnClose={hostAdded ? focusOnHostAdded : undefined}
      >
        <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
          <div className="flex min-h-0 flex-col gap-5 overflow-y-auto px-5 pt-1 pb-2">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor={machineId} className={LABEL}>
                Machine
              </label>
              <MachineSelect id={machineId} hosts={hosts} hostId={hostId} onChange={handleMachineChange} onAddHost={() => setAddingHost(true)} />
            </div>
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
                {problems.folder ?? folderNote}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
            <DialogClose asChild>
              <button type="button" className={DIALOG_BUTTONS.secondary}>
                Cancel
              </button>
            </DialogClose>
            <button type="submit" disabled={checking} className={DIALOG_BUTTONS.primary}>
              Create project
            </button>
          </div>
        </form>
      </Dialog>
      <AddHostDialog open={addingHost} onOpenChange={setAddingHost} onAdd={handleAddHost} returnFocusTo={nameRef} focusOnAdd={focusOnHostAdded} />
    </>
  );
}
