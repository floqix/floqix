import { useRef, type ReactNode, type RefCallback } from 'react';
import { SidePanelRoom } from '@/lib/sidePanelRoom';

// A page of the app's centre panel in a demo, laid out as a host's page is (see HostPage): a 40px bar
// across the top (bar), and under it what the page shows (children), in a column that scrolls on its
// own (scrollerRef and onScroll are for what keeps its rows in place). panel draws the panel beside
// it, while there's one, and gets to know whether the page is too narrow for both, where the panel
// covers it (see SidePanelRoom).
interface DemoPageProps {
  name: string;
  bar: ReactNode;
  panel?: (covering: boolean) => ReactNode;
  scrollerRef?: RefCallback<HTMLElement>;
  onScroll?: () => void;
  children: ReactNode;
}

export function DemoPage({ name, bar, panel, scrollerRef, onScroll, children }: DemoPageProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const tooNarrow = SidePanelRoom.useTooNarrow(rowRef);

  return (
    <div ref={rowRef} className="relative flex h-full min-h-0">
      <section aria-label={name} inert={tooNarrow && panel !== undefined} className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-10 shrink-0 items-center justify-between pr-4 pl-2">{bar}</div>
        <div
          ref={scrollerRef}
          onScroll={onScroll}
          className="relative min-h-0 flex-1 overflow-y-auto pr-8.5 pl-4 [--column-area-left:16px] [overflow-anchor:none] [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
        >
          <div className="centre-column @container flex flex-col gap-6 pt-8 pb-10">{children}</div>
        </div>
      </section>
      {panel?.(tooNarrow)}
    </div>
  );
}
