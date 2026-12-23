import { Tabs } from 'radix-ui';
import { ResizablePanel } from '@/components/common/resizable-panel/ResizablePanel';
import type { Host, ReportedArtifact } from '@/lib/bridge';
import type { ChatUiState } from '@/lib/interfaces/ChatUiState';
import { ArtifactList } from './components/artifact-list/ArtifactList';
import { ChatPerformance } from './components/ChatPerformance';
import { SidePanelTabs } from './components/SidePanelTabs';
import { SidePanelToggle } from './components/SidePanelToggle';

// The panel's widths in px: 500 to start with, at least 340, at most 900, and never
// leaving the chat beside it under 560.
const DEFAULT_WIDTH = 500;
const MIN_WIDTH = 340;
const MAX_WIDTH = 900;
const ROOM_BESIDE = 560;

// Where its width is kept between runs, the same for every chat's panel.
const WIDTH_KEY = 'chat-side-panel-width';

// A tab's view: the whole panel, under the tabs in its corner. Both views stay in place as
// you switch, the closed one unseen and out of reach, so a tab comes back as you left it,
// a commit's own view and all. Keyboard focus, from the tabs, shows the app's grey
// outline just inside the panel. Kept whole for Tailwind to find.
const VIEW =
  'absolute inset-0 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=inactive]:invisible';

// The chat's side panel, at its right, with two tabs, as the user picked from a design
// review: Artifacts, what Claude made in the chat, its artifacts (artifacts; see
// ArtifactList), with where the chat works, its folder (cwd), and the host it runs on, if
// any (host), for what git says of its commits; and Performance, how the chat's session is
// doing, empty for now (see ChatPerformance). The tabs are icons in the panel's top right
// corner, beside its button (see SidePanelTabs), and the open one (tab) names itself in
// the panel's title; a tab picked goes to onTabChange. The button that opens and closes
// the panel (SidePanelToggle) sits in the chat's top right corner, 8px in. While open
// (open), the panel takes its room from the chat rather than covering it, so the chat's
// column stays where it is unless the panel reaches into it (see centre-column); it
// slides in from the right edge as it opens and back out as it closes, and its left edge
// resizes it (see ResizablePanel). A click on the button hands over to onToggle. The
// parent it sits in is a relative row, with the chat before it, that clips what slides
// past it.
//
// Its look: in the panel's colour, with a hairline at its left; the tabs 8px from its top,
// as the button is, and 12px before it.
interface ChatSidePanelProps {
  open: boolean;
  tab: ChatUiState['sidePanelTab'];
  artifacts: ReportedArtifact[];
  cwd: string | undefined;
  host?: Host;
  onToggle: () => void;
  onTabChange: (tab: ChatUiState['sidePanelTab']) => void;
}

export function ChatSidePanel({ open, tab, artifacts, cwd, host, onToggle, onTabChange }: ChatSidePanelProps) {
  // Radix hands back the value of the tab picked, which is one of the two.
  function handleValueChange(value: string) {
    onTabChange(value === 'performance' ? 'performance' : 'artifacts');
  }

  return (
    <>
      <ResizablePanel
        edge="left"
        open={open}
        defaultWidth={DEFAULT_WIDTH}
        minWidth={MIN_WIDTH}
        maxWidth={MAX_WIDTH}
        roomBeside={ROOM_BESIDE}
        storageKey={WIDTH_KEY}
      >
        <aside aria-label="Side panel" className="relative h-full border-l border-border bg-background">
          <Tabs.Root value={tab} onValueChange={handleValueChange} className="h-full">
            <div className="absolute top-2 right-12 z-20">
              <SidePanelTabs />
            </div>
            <Tabs.Content value="artifacts" forceMount inert={tab !== 'artifacts'} className={VIEW}>
              <ArtifactList artifacts={artifacts} cwd={cwd} host={host} />
            </Tabs.Content>
            <Tabs.Content value="performance" forceMount inert={tab !== 'performance'} className={VIEW}>
              <ChatPerformance />
            </Tabs.Content>
          </Tabs.Root>
        </aside>
      </ResizablePanel>
      <div className="absolute top-2 right-2 z-30">
        <SidePanelToggle open={open} onToggle={onToggle} />
      </div>
    </>
  );
}
