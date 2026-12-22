import type { ReactNode } from 'react';

// The centre panel as the app draws it, holding an option's page: the canvas grey with
// 12px corners and the hairline round it, 600px tall, scrolling with the page's thin
// scrollbar, and in it the page's column (children), laid out as the Performance page
// lays out its own (see PerformanceMonitor): 24px in at the sides, 32px from the top, its
// parts 40px apart.
interface DemoPanelProps {
  children: ReactNode;
}

export function DemoPanel({ children }: DemoPanelProps) {
  return (
    <div className="@container h-[600px] overflow-y-auto rounded-[12px] border border-border bg-background [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
      <div className="centre-column flex flex-col gap-10 px-6 pt-8 pb-12">{children}</div>
    </div>
  );
}
