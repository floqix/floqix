import type { ReactNode, Ref } from 'react';
import { ChevronRight } from '@mynaui/icons-react';
import type { Trait } from '@/pages/where-it-runs-review/lib/interfaces/Trait';

// A tile, drawn as a taller row of New project's first step (see PlaceRow): a 1px grey
// edge with 8px corners, filling 4% while pointed at and 7% while pressed, the fill easing
// in over 150ms, with its contents at the top. Keyboard focus shows the app's grey
// outline 2px out. Kept whole for Tailwind to find.
const TILE =
  'isolate relative flex w-full items-start gap-3 rounded-md border border-border px-3 py-3 text-left outline-none cursor-pointer before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-opacity before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:before:bg-interactive-active active:before:opacity-100 motion-reduce:before:transition-none';

// One way a project's sessions can run, as a tile to pick it by: its icon, its name, and
// after the name, the ones of its kind already added (added), then a line on what it is
// (description), and a line for each thing it means (traits), each after its icon, and the
// chevron, going on to it on a click (onClick). tileRef is its button, for the popup to
// focus.
//
// Its look: its icon 16px and grey; its name in 13px medium near-black, with what's added
// in 11px grey; the description in 11px grey on snug lines; and each thing it means in
// 11px near-black after a 12px grey icon, 2px apart.
interface WayTileProps {
  tileRef?: Ref<HTMLButtonElement>;
  icon: ReactNode;
  name: string;
  added?: string;
  description: string;
  traits: readonly Trait[];
  onClick: () => void;
}

export function WayTile({ tileRef, icon, name, added, description, traits, onClick }: WayTileProps) {
  function handleClick() {
    onClick();
  }

  return (
    <button ref={tileRef} type="button" onClick={handleClick} className={TILE}>
      <span className="pt-0.5">{icon}</span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex min-w-0 items-baseline gap-2">
          <span className="shrink-0 text-control font-medium text-foreground">{name}</span>
          {added && <span className="min-w-0 truncate text-caption text-muted-foreground">{added}</span>}
        </span>
        <span className="text-caption-snug text-muted-foreground">{description}</span>
        <span className="flex flex-col gap-0.5 pt-0.5">
          {traits.map((trait) => (
            <span key={trait.tag} className="flex items-center gap-1.5 text-caption text-foreground">
              <trait.Icon size={12} aria-hidden="true" className="shrink-0 text-muted-foreground" />
              {trait.meaning}
            </span>
          ))}
        </span>
      </span>
      <span className="pt-1">
        <ChevronRight size={12} stroke={2} aria-hidden="true" className="text-muted-foreground" />
      </span>
    </button>
  );
}
