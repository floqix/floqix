import { useState } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { UsageFigure } from '@/pages/session-hardware-review/components/UsageFigure';
import type { ProcessGroup } from '@/pages/session-hardware-review/lib/interfaces/ProcessGroup';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';

// The columns every line of the lists shares: the name, the CPU and the memory. Kept whole
// for Tailwind to find.
const COLUMNS = 'grid h-6 grid-cols-[minmax(0,1fr)_44px_58px] items-center gap-x-3 text-small';

// A process of a program, in what a row opens, or several on one line (group; see
// ProcessGroups): the program it runs, what it's there for, and what it takes. Several
// alike say how many they are, those that only help say no more than that, and either
// opens to each, with its process ID.
//
// Its look: a 24px line of 12px text, the program in near-black and what it's for in grey,
// cut short to fit; one that opens has the app's small chevron after its words; what it
// opens to is 12px further in, in grey.
interface ProcessLineProps {
  group: ProcessGroup;
}

export function ProcessLine({ group }: ProcessLineProps) {
  const [open, setOpen] = useState(false);
  const count = group.processes.length;
  const words = group.name ? (
    <>
      <span className="shrink-0 text-foreground">
        {group.name}
        {count > 1 ? <span className="tabular-nums"> × {count}</span> : null}
      </span>
      <span className="truncate text-muted-foreground">{group.detail}</span>
    </>
  ) : (
    <span className="truncate text-muted-foreground tabular-nums">{count} helper processes</span>
  );

  function handleClick() {
    setOpen(!open);
  }

  return (
    <li className="flex flex-col">
      <div className={COLUMNS}>
        {count > 1 ? (
          <button
            type="button"
            aria-expanded={open}
            onClick={handleClick}
            className="flex min-w-0 cursor-pointer items-center gap-1.5 rounded-xs text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {words}
            <CollapseChevron open={open} tone="muted" animated />
          </button>
        ) : (
          <span className="flex min-w-0 items-center gap-1.5">{words}</span>
        )}
        <UsageFigure words={LoadWords.cpu(group.load)} />
        <UsageFigure words={LoadWords.memory(group.load)} />
      </div>
      {open ? (
        <ul className="pl-3">
          {group.processes.map(({ process, load }) => (
            <li key={process.pid} className={COLUMNS}>
              <span className="truncate text-muted-foreground tabular-nums">
                {group.name ? '' : `${process.name} · `}PID {process.pid}
              </span>
              <UsageFigure words={LoadWords.cpu(load)} />
              <UsageFigure words={LoadWords.memory(load)} />
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
