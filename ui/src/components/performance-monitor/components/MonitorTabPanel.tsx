import type { ReactNode } from 'react';
import { Tabs } from 'radix-ui';

// What a tab of the Performance page holds (value): a line on what its figures show and
// over what stretch of time (line), then its sections (children). Keyboard users reach
// it with Tab from the tabs, as its sections have nothing to focus.
//
// Its look: the line in grey 13px text, 16px in, as a section's description is, and the
// sections 24px under it, 40px apart. Keyboard focus shows the app's grey outline 2px out.
interface MonitorTabPanelProps {
  value: string;
  line: string;
  children: ReactNode;
}

export function MonitorTabPanel({ value, line, children }: MonitorTabPanelProps) {
  return (
    <Tabs.Content
      value={value}
      className="flex flex-col gap-6 rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <p className="px-4 text-control text-pretty text-muted-foreground">{line}</p>
      <div className="flex flex-col gap-10">{children}</div>
    </Tabs.Content>
  );
}
