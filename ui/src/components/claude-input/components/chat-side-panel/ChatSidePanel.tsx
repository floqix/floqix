import { useRef, useState } from 'react';
import { Tabs } from 'radix-ui';
import { ResizablePanel } from '@/components/common/resizable-panel/ResizablePanel';
import type { Host, ReportedArtifact } from '@/lib/bridge';
import { FocusUnderPanel } from '@/lib/focusUnderPanel';
import type { ChatUiState } from '@/lib/interfaces/ChatUiState';
import { ArtifactList } from './components/artifact-list/ArtifactList';
import { ChatPerformance } from './components/chat-performance/ChatPerformance';
import { SidePanelTabs } from './components/SidePanelTabs';
import { SidePanelToggle } from './components/SidePanelToggle';

// How the panel is sized, in px (see PanelSizing): 500 to start with, at least 340, at
// most 900, and never leaving the chat beside it under 560, its width kept between runs
// under its storageKey, the same for every chat's panel.
const LIST = { defaultWidth: 500, minWidth: 340, maxWidth: 900, roomBeside: 560, storageKey: 'chat-side-panel-width' };

// And while it shows a preview, as wide as it can be, but no wider than 1600 and leaving
// the chat a column of 440 beside it, its width kept under a key of its own.
const PREVIEW = { defaultWidth: 1600, minWidth: 340, maxWidth: 1600, roomBeside: 440, storageKey: 'chat-side-panel-preview-width' };

// A tab's view: the whole panel, under the tabs in its corner. Both views stay in place as
// you switch, the closed one unseen and out of reach, so a tab comes back as you left it,
// a commit's own view and all. Keyboard focus, from the tabs, shows the app's grey
// outline just inside the panel. Kept whole for Tailwind to find.
const VIEW =
  'absolute inset-0 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=inactive]:invisible';

// The chat's side panel, at its right, with two tabs, as the user picked from a design
// review: Artifacts, what Claude made in the chat, its artifacts (artifacts; see
// ArtifactList), with where the chat works, its folder (cwd), and the host it runs on, if
// any (host), for what git says of its commits and for its previews' files; and
// Performance, the CPU and memory usage of the chat's session, whose ID is tabId, measured
// only while it shows (see ChatPerformance). The tabs are icons in the panel's top right
// corner, beside its button (see SidePanelTabs), and the open one (tab) names itself in the
// panel's title; a tab picked goes to onTabChange. The button that opens and closes the
// panel (SidePanelToggle) sits in the chat's top right corner, 8px in. While open (open),
// the panel takes its room from the chat rather than covering it, so the chat's column
// stays where it is unless the panel reaches into it (see centre-column); it slides in
// from the right edge as it opens and back out as it closes, and its left edge resizes it
// (see ResizablePanel). A click on the button hands over to onToggle. The parent it sits
// in is a relative row, with the chat before it, that clips what slides past it.
//
// In a window too narrow for both (covering; see SidePanelRoom), it opens in the chat's
// place instead, over all of it but its button, which closes it, with the chat out of
// reach under it (see FocusUnderPanel).
//
// A preview opens in the Artifacts tab, in the list's place, as the user picked from a
// design review, and the panel widens for it, leaving the chat a column beside it, and
// slides back to its width as you go back to the list, or open Performance (see
// PREVIEW). Each chat's panel keeps its preview open while you're in another chat, though
// it draws pages only while the chat is the one shown (active), the panel is open and the
// preview's tab is the one open, as each is a page of its own to keep.
//
// Its look: in the panel's colour, with a hairline at its left where the chat is beside it;
// the tabs 8px from its top, as the button is, and 12px before it.
interface ChatSidePanelProps {
  tabId: number;
  open: boolean;
  covering: boolean;
  active: boolean;
  tab: ChatUiState['sidePanelTab'];
  artifacts: ReportedArtifact[];
  cwd: string | undefined;
  host?: Host;
  onToggle: () => void;
  onTabChange: (tab: ChatUiState['sidePanelTab']) => void;
}

export function ChatSidePanel({ tabId, open, covering, active, tab, artifacts, cwd, host, onToggle, onTabChange }: ChatSidePanelProps) {
  // The key of the preview open in the panel (see ChatArtifacts.keyOf), or undefined while
  // it shows the list.
  const [previewing, setPreviewing] = useState<string>();
  const onArtifacts = tab === 'artifacts';
  const panelRef = useRef<HTMLElement>(null);
  FocusUnderPanel.useFocusUnderPanel(open && covering, panelRef);

  // Radix hands back the value of the tab picked, which is one of the two.
  function handleValueChange(value: string) {
    onTabChange(value === 'performance' ? 'performance' : 'artifacts');
  }

  return (
    <>
      <ResizablePanel edge="left" open={open} covering={covering} {...(previewing && onArtifacts ? PREVIEW : LIST)}>
        <aside
          ref={panelRef}
          tabIndex={covering ? -1 : undefined}
          aria-label="Side panel"
          className={`relative h-full border-border bg-background outline-none ${covering ? '' : 'border-l'}`}
        >
          <Tabs.Root value={tab} onValueChange={handleValueChange} className="h-full">
            <div className="absolute top-2 right-12 z-20">
              <SidePanelTabs />
            </div>
            <Tabs.Content value="artifacts" forceMount inert={!onArtifacts} className={VIEW}>
              <ArtifactList
                artifacts={artifacts}
                cwd={cwd}
                host={host}
                shown={open && active && onArtifacts}
                previewing={previewing}
                onPreview={setPreviewing}
              />
            </Tabs.Content>
            <Tabs.Content value="performance" forceMount inert={onArtifacts} className={VIEW}>
              <ChatPerformance tabId={tabId} host={host} shown={open && active && !onArtifacts} />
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
