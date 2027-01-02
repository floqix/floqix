import type { ReactNode } from 'react';
import { Tabs } from 'radix-ui';
import { ArtifactList } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/ArtifactList';
import { SidePanelCorner } from '@/components/claude-input/components/chat-side-panel/lib/sidePanelCorner';
import type { DemoSession } from '@/pages/image-viewer-review/lib/demoSession';
import { DemoPerformance } from './components/DemoPerformance';
import { DemoTabs } from './components/DemoTabs';

// A tab's view, as in the app: the whole panel, under the tabs in its corner, unseen and out of
// reach while another is open.
const VIEW =
  'absolute inset-0 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=inactive]:invisible';

// The side panel of a demo's session, drawn as the app's is (see ChatSidePanel): Artifacts, where
// Claude hasn't made anything yet, and Performance, with made-up figures. In the option that opens
// an image there, a tab for it comes before them once you've opened one (imageTab).
interface DemoSidePanelProps {
  session: DemoSession;
  imageTab?: ReactNode;
}

export function DemoSidePanel({ session, imageTab }: DemoSidePanelProps) {
  const tab = session.tab();

  return (
    <aside
      aria-label="Side panel"
      className={`relative h-full border-l border-border bg-background ${imageTab ? SidePanelCorner.WITH_THREE_TABS : SidePanelCorner.WITH_TWO_TABS}`}
    >
      <Tabs.Root value={tab} onValueChange={session.pickTab} className="h-full">
        <div className="absolute top-2 right-12 z-20">
          <DemoTabs hasImage={imageTab !== undefined} />
        </div>
        {imageTab && (
          <Tabs.Content value="image" forceMount inert={tab !== 'image'} className={VIEW}>
            {imageTab}
          </Tabs.Content>
        )}
        <Tabs.Content value="artifacts" forceMount inert={tab !== 'artifacts'} className={VIEW}>
          <ArtifactList artifacts={[]} shown={tab === 'artifacts'} onPreview={() => {}} />
        </Tabs.Content>
        <Tabs.Content value="performance" forceMount inert={tab !== 'performance'} className={VIEW}>
          <DemoPerformance />
        </Tabs.Content>
      </Tabs.Root>
    </aside>
  );
}
