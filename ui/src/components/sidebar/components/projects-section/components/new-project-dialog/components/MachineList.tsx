import type { ReactNode, Ref } from 'react';
import { Box, ChevronRight, Monitor, Plus, Servers } from '@mynaui/icons-react';
import type { Host } from '@/lib/bridge';
import { HostStatuses } from '@/lib/hostStatuses';

// A row, drawn as a row of the Background commands dialog, which opens what you click too
// (see CommandsDialog): a 1px grey edge with 8px corners, filling 4% while pointed at and
// 7% while pressed, the fill easing in over 150ms. Keyboard focus shows the app's grey
// outline 2px out. While it can't be picked, it fills with nothing and takes no clicks.
// Kept whole for Tailwind to find.
const ROW =
  'isolate relative flex w-full items-center gap-2.5 rounded-md border border-border px-3 py-2 text-left outline-none enabled:cursor-pointer before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-opacity before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] enabled:hover:before:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring enabled:active:before:bg-interactive-active enabled:active:before:opacity-100 motion-reduce:before:transition-none';

// Where a new project's sessions run, the first step of the New project dialog, as the user
// picked in design reviews: a row for Local machine, then one for each host (hosts), the
// app's container on it, or a Linux host where Claude runs directly (Host.linux), then Add
// a container or host. Each row says, under its name, how the app runs Claude there and
// what Claude can reach, and which kind a host is, is picked once, as it's added (see
// HostKindList), so this step asks only where. A click on a row picks it, through onPick,
// with the host's ID, or none for the local machine, or for Add a container or host, asks
// for the step that adds one (onAddHost). A host the app can't reach says Offline at its
// row's end (see HostStatuses), and can still be picked. As the user asked, adding
// containers and hosts is a feature in development (see FeaturesInDevelopment.HOSTS): until
// it's turned on (canAddHost), Add a container or host is greyed out, takes no clicks, and
// the keyboard passes over it, with "In development" under its name. firstRef is Local
// machine's row, for the dialog to focus.
//
// Its look: the rows 6px apart, 20px in from the dialog's sides, each with a 16px grey
// icon, a monitor, a box for a container, servers for a Linux host, or a +, its name in
// 13px medium near-black over a line in 11px grey, and at its end, after Offline in 12px
// grey where it says so, a 12px grey chevron. Add a container or host, while it can't be
// picked, is light grey, icon and all, with no chevron.
interface MachineListProps {
  hosts: Host[];
  canAddHost: boolean;
  firstRef?: Ref<HTMLButtonElement>;
  onPick: (hostId: number | undefined) => void;
  onAddHost: () => void;
}

export function MachineList({ hosts, canAddHost, firstRef, onPick, onAddHost }: MachineListProps) {
  const hostStatuses = HostStatuses.useHostStatuses();

  return (
    <div className="flex flex-col gap-1.5 px-5 pt-1 pb-2">
      <MachineRow
        ref={firstRef}
        icon={<Monitor size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
        name="Local machine"
        note="In Floqix · Claude can use your local machine"
        onClick={() => onPick(undefined)}
      />
      {hosts.map((host) => (
        <MachineRow
          key={host.id}
          icon={
            host.linux ? (
              <Servers size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
            ) : (
              <Box size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
            )
          }
          name={host.name}
          note={host.linux ? 'SSH host · Claude can use the whole host' : 'Container · Claude sees only the container'}
          offline={hostStatuses.statusOf(host.id) !== 'connected'}
          onClick={() => onPick(host.id)}
        />
      ))}
      <MachineRow
        icon={<Plus size={16} aria-hidden="true" className={`shrink-0 ${canAddHost ? 'text-muted-foreground' : 'text-passive'}`} />}
        name="Add a container or host"
        note={canAddHost ? "Where sessions keep going while you're offline" : 'In development'}
        unavailable={!canAddHost}
        onClick={onAddHost}
      />
    </div>
  );
}

// One of the rows: its icon, its name over its note, and at its end Offline while the
// app can't reach its container (offline), and the chevron, opening what it's for on a
// click (onClick). While it can't be picked (unavailable), it's greyed out, with no
// chevron, and takes no clicks.
interface MachineRowProps {
  ref?: Ref<HTMLButtonElement>;
  icon: ReactNode;
  name: string;
  note: string;
  offline?: boolean;
  unavailable?: boolean;
  onClick: () => void;
}

function MachineRow({ ref, icon, name, note, offline = false, unavailable = false, onClick }: MachineRowProps) {
  function handleClick() {
    onClick();
  }

  return (
    <button ref={ref} type="button" disabled={unavailable} onClick={handleClick} className={ROW}>
      {icon}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={`truncate text-control font-medium ${unavailable ? 'text-passive' : 'text-foreground'}`}>{name}</span>
        <span className={`truncate text-caption ${unavailable ? 'text-passive' : 'text-muted-foreground'}`}>{note}</span>
      </span>
      {offline && <span className="shrink-0 text-small text-muted-foreground">Offline</span>}
      {!unavailable && <ChevronRight size={12} stroke={2} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
    </button>
  );
}
