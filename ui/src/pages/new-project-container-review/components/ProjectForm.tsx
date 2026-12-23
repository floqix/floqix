import { useId, type FormEvent, type Ref } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import type { Host } from '@/lib/bridge';
import { DemoMachineSelect } from '@/pages/new-project-container-review/components/DemoMachineSelect';
import { ProjectFields } from '@/pages/new-project-container-review/components/ProjectFields';
import type { DemoProject } from '@/pages/new-project-container-review/lib/interfaces/DemoProject';
import type { ProjectDraft } from '@/pages/new-project-container-review/lib/projectDraft';

// The label of New project's rows. Kept whole for Tailwind to find.
const LABEL = 'text-control font-semibold text-foreground';

// What New project asks, as options A, B and C draw it in their popup: with machine, the
// Machine row (DemoMachineSelect) over the fields, whose Add a container… asks for Add a
// container through onAddHost; then the project's name, and on this computer its folder
// (ProjectFields), as the draft has them (draft), on this computer or in the container
// the draft's machine is (hosts). Cancel calls onCancel. Create project, or Enter in a
// field, hands the project to onCreate once the draft has what it needs, and otherwise
// shows what's wrong under its field. nameRef and folderRef are the fields, for the popup
// to focus. While machineGlowing, the Machine button lights up, as when a container Add a
// container has just added is picked, until onMachineGlowEnd.
//
// Its look is New project's: the fields 20px apart, 20px in from the panel's sides, the
// Machine row with its label at the left and the button at the right, and Cancel and the
// near-black Create project at the bottom right, 8px apart.
interface ProjectFormProps {
  draft: ProjectDraft;
  hosts: Host[];
  machine: boolean;
  machineGlowing?: boolean;
  nameRef?: Ref<HTMLInputElement>;
  folderRef?: Ref<HTMLInputElement>;
  onMachineGlowEnd?: () => void;
  onAddHost?: () => void;
  onCancel: () => void;
  onCreate: (project: Pick<DemoProject, 'name' | 'path' | 'hostId'>) => void;
}

export function ProjectForm({
  draft,
  hosts,
  machine,
  machineGlowing = false,
  nameRef,
  folderRef,
  onMachineGlowEnd,
  onAddHost,
  onCancel,
  onCreate,
}: ProjectFormProps) {
  const machineId = useId();
  const host = hosts.find((each) => each.id === draft.hostId());

  function handleMachineChange(hostId: number | undefined) {
    draft.pickMachine(hostId);
  }

  function handleAddHost() {
    onAddHost?.();
  }

  function handleCancel() {
    onCancel();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const project = draft.project(host !== undefined);
    if (project) onCreate(project);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
      <div className="flex min-h-0 flex-col gap-5 overflow-y-auto px-5 pt-1 pb-2">
        {machine && (
          <div className="flex items-center justify-between gap-3">
            <label htmlFor={machineId} className={LABEL}>
              Machine
            </label>
            <DemoMachineSelect
              id={machineId}
              hosts={hosts}
              hostId={draft.hostId()}
              glowing={machineGlowing}
              onGlowEnd={onMachineGlowEnd}
              onChange={handleMachineChange}
              onAddHost={handleAddHost}
            />
          </div>
        )}
        <ProjectFields draft={draft} inContainer={host !== undefined} nameRef={nameRef} folderRef={folderRef} />
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
        <button type="button" onClick={handleCancel} className={DIALOG_BUTTONS.secondary}>
          Cancel
        </button>
        <button type="submit" className={DIALOG_BUTTONS.primary}>
          Create project
        </button>
      </div>
    </form>
  );
}
