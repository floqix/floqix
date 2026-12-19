import type { ReactNode, Ref } from 'react';

// A demo's window, a small copy of the app's: the window's grey, with the sidebar
// (sidebar) at its left, 240px wide as the app's starts, and the centre panel beside it,
// empty, as when no session is open. Over them goes what the demo opens (children), such
// as its popups, which sit in this window as the app's sit in its own. ref is the window,
// for a demo to measure what's in it.
interface DemoWindowProps {
  ref?: Ref<HTMLDivElement>;
  sidebar: ReactNode;
  children?: ReactNode;
}

export function DemoWindow({ ref, sidebar, children }: DemoWindowProps) {
  return (
    <div ref={ref} className="relative flex h-[540px] overflow-hidden rounded-[12px] border border-border bg-sidebar">
      <div className="w-60 shrink-0 pt-1">{sidebar}</div>
      <div className="my-2 mr-2 min-w-0 flex-1 rounded-[12px] bg-background" />
      {children}
    </div>
  );
}
