import type { ReactNode, Ref } from 'react';
import { ChevronRight } from '@mynaui/icons-react';

// A tile, drawn as a taller row of New project's first step (see MachineList), with what
// it holds at the top: a 1px grey edge with 8px corners, filling 4% while pointed at and
// 7% while pressed, the fill easing in over 150ms. Keyboard focus shows the app's grey
// outline 2px out. Kept whole for Tailwind to find.
const TILE =
  'isolate relative flex w-full cursor-pointer items-start gap-2.5 rounded-md border border-border px-3 py-2.5 text-left outline-none before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-opacity before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:before:bg-interactive-active active:before:opacity-100 motion-reduce:before:transition-none';

// One of the choices a step of New project asks for, such as which kind of host to add
// (HostKindList) or where a container runs (ContainerPlaceList), as a tile: its icon, 16px
// and grey; its name in 13px medium near-black; a line on it in 11px grey (description);
// and, where the choices differ in what they mean, a line for each thing it means
// (meanings) in 11px near-black, each after its 12px grey icon. A 12px grey chevron at the
// top of its end says that a click goes on to it (onClick).
interface ChoiceTileProps {
  ref?: Ref<HTMLButtonElement>;
  icon: ReactNode;
  name: string;
  description: string;
  meanings?: readonly { icon: ReactNode; text: string }[];
  onClick: () => void;
}

export function ChoiceTile({ ref, icon, name, description, meanings, onClick }: ChoiceTileProps) {
  function handleClick() {
    onClick();
  }

  return (
    <button ref={ref} type="button" onClick={handleClick} className={TILE}>
      <span className="pt-0.5">{icon}</span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate text-control font-medium text-foreground">{name}</span>
        <span className="text-caption-snug text-muted-foreground">{description}</span>
        {meanings && (
          <span className="flex flex-col gap-0.5 pt-0.5">
            {meanings.map((meaning) => (
              <span key={meaning.text} className="flex items-center gap-1.5 text-caption text-foreground">
                {meaning.icon}
                {meaning.text}
              </span>
            ))}
          </span>
        )}
      </span>
      <span className="pt-1">
        <ChevronRight size={12} stroke={2} aria-hidden="true" className="text-muted-foreground" />
      </span>
    </button>
  );
}
