import { useState } from 'react';
import type { ReactNode } from 'react';
import type { PanelTab } from '@/pages/side-panel-tabs-review/lib/interfaces/PanelTab';
import { PanelTabs } from '@/pages/side-panel-tabs-review/lib/panelTabs';
import { ChatWithPanel } from './chat-with-panel/ChatWithPanel';
import { DemoBar } from './DemoBar';

// An option working: the line over it, with what to try (hint), how many tabs it shows
// and the panel's width (see DemoBar), over a chat with its side panel open (see
// ChatWithPanel), whose top the option draws (header), from the tabs it shows and the one
// open. It starts with the two tabs the panel gets now, Artifacts open, at the 500 px the
// panel starts at; with fewer tabs again, a tab that's gone gives way to Artifacts.
interface TabsDemoProps {
  hint: string;
  header: (tabs: PanelTab[], open: PanelTab) => ReactNode;
}

export function TabsDemo({ hint, header }: TabsDemoProps) {
  const [count, setCount] = useState<'now' | 'planned'>('now');
  const [width, setWidth] = useState(500);
  const [open, setOpen] = useState('artifacts');
  const tabs = PanelTabs.of(count);
  const openTab = tabs.find((tab) => tab.value === open) ?? tabs[0];

  return (
    <div className="flex flex-col gap-3">
      <DemoBar hint={hint} count={count} onCountChange={setCount} width={width} onWidthChange={setWidth} />
      <ChatWithPanel width={width} tabs={tabs} open={openTab.value} onOpenChange={setOpen} header={header(tabs, openTab)} />
    </div>
  );
}
