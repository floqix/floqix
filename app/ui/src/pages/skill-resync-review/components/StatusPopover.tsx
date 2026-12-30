import { useEffect, useRef, type KeyboardEvent } from 'react';
import type { DemoSync } from '../lib/demo-sync/demoSync';
import { SyncWords } from '../lib/syncWords';
import { CopyNote } from './CopyNote';
import { NoProjects } from './NoProjects';
import { PlaceIcon } from './PlaceIcon';
import { ResyncAllButton } from './ResyncAllButton';
import { SyncIcon } from './SyncIcon';

// A skill's projects in a popover under the status in its row, as a commit's checks open from its
// status on GitHub: one sentence, a short line for each project, and one button. Escape or a click
// elsewhere in the demo closes it (onClose, which is told whether the focus should go back to the
// status). It takes the focus as it opens, but not as the review does (focusOnOpen).
//
// Its look: the app's popover, 320px wide, its lines 28px tall, which scroll when they don't fit,
// with the button always in view.
interface StatusPopoverProps {
  sync: DemoSync;
  skill: string;
  focusOnOpen: boolean;
  onClose: (returnFocus: boolean) => void;
}

export function StatusPopover({ sync, skill, focusOnOpen, onClose }: StatusPopoverProps) {
  const ref = useRef<HTMLDivElement>(null);
  const copies = sync.copiesOf(skill);

  useEffect(() => {
    if (focusOnOpen) ref.current?.focus({ preventScroll: true });
  }, [focusOnOpen]);

  // A click in this demo outside the popover and its row's status closes it. One in the rest of
  // the review leaves it as it is.
  useEffect(() => {
    const demo = ref.current?.closest('[data-demo]');
    const anchor = ref.current?.parentElement;
    const listener = (event: Event) => {
      if (event.target instanceof Node && !anchor?.contains(event.target)) onClose(false);
    };
    demo?.addEventListener('pointerdown', listener);
    return () => demo?.removeEventListener('pointerdown', listener);
  }, [onClose]);

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    onClose(true);
  }

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={`${skill}'s projects`}
      data-sync-area
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="absolute top-full right-0 z-20 mt-1.5 flex max-h-[21rem] w-80 max-w-[calc(100cqw-3rem)] flex-col rounded-lg border border-border-overlay bg-popover text-left shadow-popover outline-none"
    >
      {copies.length === 0 ? (
        <div className="p-3">
          <NoProjects skill={skill} />
        </div>
      ) : (
        <>
          <h2 className="px-3 pt-3 pb-1.5 text-control font-medium text-foreground">{SyncWords.headline(sync.summaryOf(skill))}</h2>
          <ul className="flex min-h-0 flex-col overflow-y-auto px-3 pb-2 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
            {copies.map((copy) => (
              <li key={copy.project.name} className="flex h-7 min-w-0 shrink-0 items-center gap-2">
                <SyncIcon state={copy.state} />
                <span className="flex min-w-0 flex-1 items-center gap-1.5">
                  <span className="truncate text-small text-foreground">{copy.project.name}</span>
                  <PlaceIcon host={copy.project.host} />
                </span>
                <CopyNote copy={copy} />
              </li>
            ))}
          </ul>
          <div className="border-t border-border p-2 empty:hidden">
            <ResyncAllButton sync={sync} skill={skill} main />
          </div>
        </>
      )}
    </div>
  );
}
