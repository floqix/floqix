import { useEffect, useRef, type ReactNode, type Ref } from 'react';
import { ChevronRight, Monitor, Servers } from '@mynaui/icons-react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { DemoPopup } from '@/pages/container-setup-review/components/DemoPopup';

// A tile, as Add a container or host's are drawn (HostKindList): a 1px grey edge with 8px
// corners, filling 4% while pointed at and 7% while pressed. Kept whole for Tailwind to
// find.
const TILE =
  'isolate relative flex w-full cursor-pointer items-start gap-2.5 rounded-md border border-border px-3 py-2.5 text-left outline-none before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-opacity before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:before:bg-interactive-active active:before:opacity-100 motion-reduce:before:transition-none';

// Where the container runs, which every option asks first, in place of whether it's an
// existing container or a new one: a tile for this computer, where the app starts it
// itself, and one for another, where you run a command. Either starts the setup (onPick).
// The first takes the focus as it opens.
interface PlacePopupProps {
  onPick: (setupCase: 'this' | 'other') => void;
  onClose: () => void;
}

export function PlacePopup({ onPick, onClose }: PlacePopupProps) {
  const firstRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    firstRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <DemoPopup title="Add a container" description="Where should it run?" onClose={onClose}>
      <div className="flex flex-col gap-1.5 px-5 pb-2">
        <PlaceTile
          ref={firstRef}
          icon={<Monitor size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
          name="This computer"
          description="The app starts it with Docker, or connects to the one already here."
          onClick={() => onPick('this')}
        />
        <PlaceTile
          icon={<Servers size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
          name="Another computer"
          description="You run one command there, and the app connects to it by itself."
          onClick={() => onPick('other')}
        />
      </div>
      <div className="flex shrink-0 items-center justify-end gap-2 p-4 pt-3">
        <button type="button" onClick={onClose} className={DIALOG_BUTTONS.secondary}>
          Cancel
        </button>
      </div>
    </DemoPopup>
  );
}

// One of the places, as a tile: its icon, its name in 13px medium near-black, and a line
// on what picking it does in 11px grey (description), with a chevron at its end.
interface PlaceTileProps {
  ref?: Ref<HTMLButtonElement>;
  icon: ReactNode;
  name: string;
  description: string;
  onClick: () => void;
}

function PlaceTile({ ref, icon, name, description, onClick }: PlaceTileProps) {
  function handleClick() {
    onClick();
  }

  return (
    <button ref={ref} type="button" onClick={handleClick} className={TILE}>
      <span className="pt-0.5">{icon}</span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-control font-medium text-foreground">{name}</span>
        <span className="text-caption-snug text-muted-foreground">{description}</span>
      </span>
      <span className="pt-1">
        <ChevronRight size={12} stroke={2} aria-hidden="true" className="text-muted-foreground" />
      </span>
    </button>
  );
}
