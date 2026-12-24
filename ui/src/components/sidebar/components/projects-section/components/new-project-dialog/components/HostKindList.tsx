import type { ReactNode, Ref } from 'react';
import { Box, ChevronRight, Infinity as InfinityIcon, LockOpen, Servers, Shield } from '@mynaui/icons-react';

// A tile, drawn as a taller row of New project's first step (see MachineList), with what
// it holds at the top: a 1px grey edge with 8px corners, filling 4% while pointed at and
// 7% while pressed, the fill easing in over 150ms. Keyboard focus shows the app's grey
// outline 2px out. While it can't be picked, it fills with nothing and takes no clicks.
// Kept whole for Tailwind to find.
const TILE =
  'isolate relative flex w-full items-start gap-2.5 rounded-md border border-border px-3 py-2.5 text-left outline-none enabled:cursor-pointer before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-opacity before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] enabled:hover:before:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring enabled:active:before:bg-interactive-active enabled:active:before:opacity-100 motion-reduce:before:transition-none';

// What New project's Add a container or host asks, as the user picked in a design review:
// which kind of host to add, a tile for each, Container and SSH host. Each says what it is,
// then, a line each and in the same order, what it means for the project's sessions and
// for what Claude can reach, as design systems ask of choices to compare. Which kind a host
// is, is picked once, here, as it's added, so New project's first step asks only where.
// Container goes on to Add a container (onAddContainer). An SSH host, another computer the
// app reaches over SSH, where Claude runs directly, as you, isn't built yet, so its tile is
// greyed out, takes no clicks, and the keyboard passes over it, with "In development" after
// its name. firstRef is Container's tile, for the popup to focus.
//
// Its look: the tiles 6px apart, 20px in from the popup's sides, each with a 16px grey
// icon, a box or servers, its name in 13px medium near-black, a line on what it is in 11px
// grey, then each thing it means in 11px near-black after a 12px grey icon, and a 12px grey
// chevron at the top of its end. SSH host is light grey, icons and all, with no chevron.
interface HostKindListProps {
  firstRef?: Ref<HTMLButtonElement>;
  onAddContainer: () => void;
}

export function HostKindList({ firstRef, onAddContainer }: HostKindListProps) {
  return (
    <div className="flex flex-col gap-1.5 px-5 pt-1 pb-2">
      <HostKindTile
        ref={firstRef}
        icon={<Box size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
        name="Container"
        description="The app's container, with Docker, on this computer or another."
        meanings={[
          { icon: <InfinityIcon size={12} aria-hidden="true" className="shrink-0 text-muted-foreground" />, text: "Keeps going while you're offline" },
          { icon: <Shield size={12} aria-hidden="true" className="shrink-0 text-muted-foreground" />, text: 'Claude sees only the container' },
        ]}
        onClick={onAddContainer}
      />
      <HostKindTile
        icon={<Servers size={16} aria-hidden="true" className="shrink-0 text-passive" />}
        name="SSH host"
        description="Another computer you reach over SSH, where Claude runs directly, as you."
        meanings={[
          { icon: <InfinityIcon size={12} aria-hidden="true" className="shrink-0 text-passive" />, text: "Keeps going while you're offline" },
          { icon: <LockOpen size={12} aria-hidden="true" className="shrink-0 text-passive" />, text: 'Claude can use the whole computer' },
        ]}
        unavailable
      />
    </div>
  );
}

// One kind of host, as a tile: its icon, its name, the line on what it is (description),
// and a line for each thing it means (meanings), each after its icon, going on to adding
// one on a click (onClick). While it can't be picked (unavailable), it's greyed out, says
// In development after its name, has no chevron, and takes no clicks.
interface HostKindTileProps {
  ref?: Ref<HTMLButtonElement>;
  icon: ReactNode;
  name: string;
  description: string;
  meanings: readonly { icon: ReactNode; text: string }[];
  unavailable?: boolean;
  onClick?: () => void;
}

function HostKindTile({ ref, icon, name, description, meanings, unavailable = false, onClick }: HostKindTileProps) {
  function handleClick() {
    onClick?.();
  }

  return (
    <button ref={ref} type="button" disabled={unavailable} onClick={handleClick} className={TILE}>
      <span className="pt-0.5">{icon}</span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex min-w-0 items-baseline gap-2">
          <span className={`truncate text-control font-medium ${unavailable ? 'text-passive' : 'text-foreground'}`}>{name}</span>
          {unavailable && <span className="shrink-0 text-caption text-passive">In development</span>}
        </span>
        <span className={`text-caption-snug ${unavailable ? 'text-passive' : 'text-muted-foreground'}`}>{description}</span>
        <span className="flex flex-col gap-0.5 pt-0.5">
          {meanings.map((meaning) => (
            <span key={meaning.text} className={`flex items-center gap-1.5 text-caption ${unavailable ? 'text-passive' : 'text-foreground'}`}>
              {meaning.icon}
              {meaning.text}
            </span>
          ))}
        </span>
      </span>
      {!unavailable && (
        <span className="pt-1">
          <ChevronRight size={12} stroke={2} aria-hidden="true" className="text-muted-foreground" />
        </span>
      )}
    </button>
  );
}
