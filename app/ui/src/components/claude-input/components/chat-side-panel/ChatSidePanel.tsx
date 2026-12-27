import { useRef, useState, type RefObject } from 'react';
import { Tabs } from 'radix-ui';
import type { SidePanelState } from '@/components/claude-input/lib/kept-side-panel/sidePanelState';
import { Edges } from '@/components/common/lib/edge/edges';
import { ResizablePanel } from '@/components/common/resizable-panel/ResizablePanel';
import type { Host, PermissionRequest, ReportedArtifact } from '@/lib/bridge';
import { FocusUnderPanel } from '@/lib/focusUnderPanel';
import type { AskedChange } from '@/lib/interfaces/AskedChange';
import type { ChatUiState } from '@/lib/interfaces/ChatUiState';
import { ArtifactList } from './components/artifact-list/ArtifactList';
import { ChangeView } from './components/change-view/ChangeView';
import { ChatPerformance } from './components/chat-performance/ChatPerformance';
import { SidePanelTabs } from './components/SidePanelTabs';
import { SidePanelToggle } from './components/SidePanelToggle';
import { SidePanelCorner } from './lib/sidePanelCorner';

// How the panel is sized, in px (see PanelSizing): 500 to start with, at least 340, at
// most 900, and never leaving the chat beside it under 560, its width kept between runs
// under its storageKey, the same for every chat's panel.
const LIST = { defaultWidth: 500, minWidth: 340, maxWidth: 900, roomBeside: 560, storageKey: 'chat-side-panel-width' };

// And while it shows a preview, as wide as it can be, but no wider than 1600 and leaving
// the chat a column of 440 beside it, its width kept under a key of its own.
const PREVIEW = { defaultWidth: 1600, minWidth: 340, maxWidth: 1600, roomBeside: 440, storageKey: 'chat-side-panel-preview-width' };

// And while it shows a change, wide enough to start with for lines of about 100 characters,
// but leaving the chat the same column beside it, its width kept under a key of its own too.
const CHANGES = { defaultWidth: 760, minWidth: 340, maxWidth: 1600, roomBeside: 440, storageKey: 'chat-side-panel-changes-width' };

// A tab's view: the whole panel, under the tabs in its corner. All the views stay in place as
// you switch, the closed ones unseen and out of reach, so a tab comes back as you left it,
// a commit's own view and all. Keyboard focus, from the tabs, shows the app's grey
// outline just inside the panel. Kept whole for Tailwind to find.
const VIEW =
  'absolute inset-0 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=inactive]:invisible';

// The chat's side panel, at its right, with a tab for each thing it shows, as the user picked
// from a design review: Artifacts, what Claude made in the chat, its artifacts (artifacts; see
// ArtifactList), with where the chat works, its folder (cwd), and the host it runs on, if
// any (host), for what git says of its commits and for its previews' files; and
// Performance, the CPU and memory usage of the chat's session, whose ID is tabId, measured
// only while it shows (see ChatPerformance). The tabs are icons in the panel's top right
// corner, beside its button (see SidePanelTabs), and the open one names itself in the
// panel's title; a tab picked goes to onTabChange. The button that opens and closes the
// panel (SidePanelToggle) sits in the chat's top right corner, 8px in. While it's open, which
// panel says, with its tab (see SidePanelState), it takes its room from the chat rather than
// covering it, so the chat's column stays where it is unless the panel reaches into it (see
// centre-column); it slides in from the right edge as it opens and back out as it closes, still
// drawing what it showed, and its left edge resizes it (see ResizablePanel). A click on the
// button hands over to onToggle. The parent it sits in is a relative row, with the chat before
// it, that clips what slides past it.
//
// Once Claude has asked to change a file, it has a third tab, Changes, as the user picked from
// another design review: the change it last asked about (change; see ChangeView), which Open
// diff on the permission prompt opens, in a box that diffRef gets. While it waits for your
// answer, what asks you (request), whether an answer is on its way (answering) and why the last
// one couldn't go (answerError) go with it, and your answer goes to onAnswer.
//
// In a window too narrow for both (see SidePanelRoom), it opens in the chat's place instead,
// over all of it but its button, which closes it, with the chat out of reach under it (see
// FocusUnderPanel).
//
// A preview opens in the Artifacts tab, in the list's place, as the user picked from a
// design review, and the panel widens for it, leaving the chat a column beside it, and
// slides back to its width as you go back to the list, or open Performance (see
// PREVIEW). Each chat's panel keeps its preview open while you're in another chat, though
// it draws pages only while the chat is the one shown (active), the panel is open and the
// preview's tab is the one open, as each is a page of its own to keep, or the one that
// closing a change goes back to, so the page is then as you left it.
//
// Its look: in the panel's colour, with a hairline at its left where the chat is beside it;
// the tabs 8px from its top, as the button is, and 12px before it.
interface ChatSidePanelProps {
  tabId: number;
  panel: SidePanelState;
  active: boolean;
  change: AskedChange | undefined;
  request: PermissionRequest | undefined;
  answering: boolean;
  answerError: string | undefined;
  diffRef: RefObject<HTMLDivElement | null>;
  artifacts: ReportedArtifact[];
  cwd: string | undefined;
  host?: Host;
  onToggle: () => void;
  onTabChange: (tab: ChatUiState['sidePanelTab']) => void;
  onAnswer: (request: PermissionRequest, decision: string) => void;
}

export function ChatSidePanel({
  tabId,
  panel,
  active,
  change,
  request,
  answering,
  answerError,
  diffRef,
  artifacts,
  cwd,
  host,
  onToggle,
  onTabChange,
  onAnswer,
}: ChatSidePanelProps) {
  // The key of the preview open in the panel (see ChatArtifacts.keyOf), or undefined while
  // it shows the list.
  const [previewing, setPreviewing] = useState<string>();
  const open = panel.isOpen();
  const covering = panel.isTooNarrow();
  // The tab it draws: the open one, or while it's closed, the one that was, so it slides out as
  // it was rather than as it opens next.
  const [tab, setTab] = useState(() => panel.tab());
  if (open && tab !== panel.tab()) setTab(panel.tab());
  const showsPreview = tab === 'artifacts' && previewing !== undefined;
  const panelRef = useRef<HTMLElement>(null);
  FocusUnderPanel.useFocusUnderPanel(panel.covers(), panelRef);

  // How the panel is sized for what it draws.
  function sizing() {
    if (tab === 'changes') return CHANGES;
    return showsPreview ? PREVIEW : LIST;
  }

  // Radix hands back the value of the tab picked, which is one of the three.
  function handleValueChange(value: string) {
    onTabChange(value === 'changes' || value === 'performance' ? value : 'artifacts');
  }

  return (
    <>
      <ResizablePanel edge={Edges.LEFT} open={open} covering={covering} {...sizing()}>
        <aside
          ref={panelRef}
          tabIndex={covering ? -1 : undefined}
          aria-label="Side panel"
          className={[
            'relative h-full border-border bg-background outline-none',
            covering ? '' : 'border-l',
            change ? SidePanelCorner.WITH_THREE_TABS : SidePanelCorner.WITH_TWO_TABS,
          ].join(' ')}
        >
          <Tabs.Root value={tab} onValueChange={handleValueChange} className="h-full">
            <div className="absolute top-2 right-12 z-20">
              <SidePanelTabs hasChanges={change !== undefined} news={panel.hasNews()} />
            </div>
            {change && (
              <Tabs.Content value="changes" forceMount inert={tab !== 'changes'} className={VIEW}>
                <ChangeView
                  asked={change}
                  request={request}
                  answering={answering}
                  error={answerError}
                  shown={active && panel.shows('changes')}
                  covering={covering}
                  boxRef={diffRef}
                  onAnswer={(decision) => request && onAnswer(request, decision)}
                />
              </Tabs.Content>
            )}
            <Tabs.Content value="artifacts" forceMount inert={tab !== 'artifacts'} className={VIEW}>
              <ArtifactList
                artifacts={artifacts}
                cwd={cwd}
                host={host}
                shown={active && (panel.shows('artifacts') || panel.returnsToArtifacts())}
                previewing={previewing}
                onPreview={setPreviewing}
              />
            </Tabs.Content>
            <Tabs.Content value="performance" forceMount inert={tab !== 'performance'} className={VIEW}>
              <ChatPerformance tabId={tabId} host={host} shown={active && panel.shows('performance')} />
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
