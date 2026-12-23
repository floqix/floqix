import type { ReactNode, Ref } from 'react';
import { ChevronRight, Monitor, Plus, Servers } from '@mynaui/icons-react';
import type { Host } from '@/lib/bridge';

// Where a new project's sessions can run, as the first step of Option C's New project: a
// row for This computer (onPick(undefined)), one for the container on each host (hosts,
// onPick with the host's number), and Set up a new container, which asks for Add a
// container (onAddHost). firstRef is This computer's row, for the popup to focus.
//
// Its look: the rows 6px apart, 20px in from the panel's sides, each drawn as a row of
// the Background commands popup, which opens what you click too (see CommandsDialog): a
// 1px grey edge with 8px corners, filling 4% while pointed at and 7% while pressed, a
// 16px grey icon, its name in 13px medium near-black over a line in 11px grey, and a grey
// chevron at its end. Keyboard focus shows the app's grey outline 2px out.
interface MachineListProps {
  hosts: Host[];
  firstRef?: Ref<HTMLButtonElement>;
  onPick: (hostId: number | undefined) => void;
  onAddHost: () => void;
}

export function MachineList({ hosts, firstRef, onPick, onAddHost }: MachineListProps) {
  return (
    <div className="flex flex-col gap-1.5 px-5 pt-1 pb-2">
      <MachineRow ref={firstRef} icon={<Monitor size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />} name="This computer" note="A folder here, picked with Browse…" onClick={() => onPick(undefined)} />
      {hosts.map((host) => (
        <MachineRow
          key={host.id}
          icon={<Servers size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
          name={host.name}
          note="The app's container there, in /workspace"
          onClick={() => onPick(host.id)}
        />
      ))}
      <MachineRow
        icon={<Plus size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
        name="Set up a new container"
        note="The app's container, on this computer or another"
        onClick={onAddHost}
      />
    </div>
  );
}

// One of the rows: its icon, its name over its note, and the chevron, opening what it's
// for on a click (onClick).
interface MachineRowProps {
  ref?: Ref<HTMLButtonElement>;
  icon: ReactNode;
  name: string;
  note: string;
  onClick: () => void;
}

function MachineRow({ ref, icon, name, note, onClick }: MachineRowProps) {
  function handleClick() {
    onClick();
  }

  return (
    <button
      ref={ref}
      type="button"
      onClick={handleClick}
      className="isolate relative flex w-full cursor-pointer items-center gap-2.5 rounded-md border border-border px-3 py-2 text-left outline-none before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-opacity before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:before:bg-interactive-active active:before:opacity-100 motion-reduce:before:transition-none"
    >
      {icon}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-control font-medium text-foreground">{name}</span>
        <span className="truncate text-caption text-muted-foreground">{note}</span>
      </span>
      <ChevronRight size={12} stroke={2} aria-hidden="true" className="shrink-0 text-muted-foreground" />
    </button>
  );
}
