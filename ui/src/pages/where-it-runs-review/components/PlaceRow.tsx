import type { ReactNode, Ref } from 'react';
import { ChevronRight } from '@mynaui/icons-react';
import type { Trait } from '@/pages/where-it-runs-review/lib/interfaces/Trait';

// A row, drawn as New project's first step draws its rows (see MachineRow in
// MachineList): a 1px grey edge with 8px corners, filling 4% while pointed at and 7% while
// pressed, the fill easing in over 150ms. Keyboard focus shows the app's grey outline 2px
// out. Kept whole for Tailwind to find.
const ROW =
  'isolate relative flex w-full items-center gap-2.5 rounded-md border border-border px-3 py-2 text-left outline-none enabled:cursor-pointer before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-opacity before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] enabled:hover:before:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring enabled:active:before:bg-interactive-active enabled:active:before:opacity-100 motion-reduce:before:transition-none';

// One place a project can run, as a row of a demo's first step: its icon, its name over
// its note, and at its end Offline while the app can't reach it (offline), then, when it
// has them, a tag for each thing its way of running means (traits), so the tags line up
// from row to row, and the chevron, opening what it's for on a click (onClick). Pointing
// at a tag says what it means in full. rowRef is its button, for the popup to focus.
//
// Its look is the merged step's: its icon 16px and grey, its name in 13px medium
// near-black over a line in 11px grey, Offline in 12px grey and a 12px grey chevron. A tag
// is a round-ended grey outline 20px tall, with a 12px grey icon before its word in 10px
// medium grey, as a project's badge in the sidebar is drawn.
interface PlaceRowProps {
  rowRef?: Ref<HTMLButtonElement>;
  icon: ReactNode;
  name: string;
  note: string;
  traits?: readonly Trait[];
  offline?: boolean;
  onClick: () => void;
}

export function PlaceRow({ rowRef, icon, name, note, traits = [], offline = false, onClick }: PlaceRowProps) {
  function handleClick() {
    onClick();
  }

  return (
    <button ref={rowRef} type="button" onClick={handleClick} className={ROW}>
      {icon}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-control font-medium text-foreground">{name}</span>
        <span className="truncate text-caption text-muted-foreground">{note}</span>
      </span>
      {offline && <span className="shrink-0 text-small text-muted-foreground">Offline</span>}
      {traits.map((trait) => (
        <span
          key={trait.tag}
          title={trait.meaning}
          className="inline-flex h-5 shrink-0 items-center gap-1 rounded-full border border-border px-1.5 text-micro font-medium whitespace-nowrap text-muted-foreground"
        >
          <trait.Icon size={12} aria-hidden="true" />
          {trait.tag}
        </span>
      ))}
      <ChevronRight size={12} stroke={2} aria-hidden="true" className="shrink-0 text-muted-foreground" />
    </button>
  );
}
