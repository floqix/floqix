import type { ReactNode } from 'react';
import { Tabs } from 'radix-ui';
import type { DemoSession } from '@/pages/side-panel-diff-review/lib/demo-session/demoSession';
import type { SidePanelTab } from '@/pages/side-panel-diff-review/lib/interfaces/PanelState';
import { DemoArtifacts } from './components/DemoArtifacts';
import { DemoPerformance } from './components/DemoPerformance';
import { DemoTabs } from './components/DemoTabs';

// A tab's view, as in the app: the whole panel, under the tabs in its corner, unseen and out of
// reach while another is open.
const VIEW =
  'absolute inset-0 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=inactive]:invisible';

// The side panel of a demo's session, drawn as the app's is (see ChatSidePanel), with made-up
// artifacts and figures: Artifacts and Performance, and before them, in the option that has it,
// Changes (changes). Or over them all, a view that's in none of the tabs (view), while which no
// tab is the open one, and the arrow keys move between them without opening any.
interface DemoSidePanelProps {
  session: DemoSession;
  changes?: ReactNode;
  view?: ReactNode;
  onTabPick: (tab: SidePanelTab) => void;
  onPreviewToggle: () => void;
}

export function DemoSidePanel({ session, changes, view, onTabPick, onPreviewToggle }: DemoSidePanelProps) {
  const { tab, previewing, news } = session.panel();
  const { widths, commits } = session.now;
  const clear = changes ? 'three' : 'two';

  // Radix hands back the value of the tab picked, which is one of the three.
  function handleValueChange(value: string) {
    onTabPick(value === 'changes' || value === 'performance' ? value : 'artifacts');
  }

  return (
    <aside aria-label="Side panel" className={`relative h-full border-border bg-background ${widths.covers() ? '' : 'border-l'}`}>
      <Tabs.Root value={view ? '' : tab} onValueChange={handleValueChange} activationMode={view ? 'manual' : 'automatic'} className="h-full">
        <div className="absolute top-2 right-12 z-20">
          <DemoTabs hasChanges={changes !== undefined} news={news} />
        </div>
        {changes && (
          <Tabs.Content value="changes" forceMount inert={tab !== 'changes'} className={VIEW}>
            {changes}
          </Tabs.Content>
        )}
        <Tabs.Content value="artifacts" forceMount inert={tab !== 'artifacts' || view !== undefined} className={VIEW}>
          <DemoArtifacts commits={commits} previewing={previewing} shown={session.showsArtifacts()} clear={clear} onPreviewToggle={onPreviewToggle} />
        </Tabs.Content>
        <Tabs.Content value="performance" forceMount inert={tab !== 'performance' || view !== undefined} className={VIEW}>
          <DemoPerformance clear={clear} />
        </Tabs.Content>
      </Tabs.Root>
      {view && <div className="absolute inset-0 z-10">{view}</div>}
    </aside>
  );
}
