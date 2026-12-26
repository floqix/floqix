import type { KeyboardEvent } from 'react';
import { ArrowLeft } from '@mynaui/icons-react';
import { SidePanelToggle } from '@/components/claude-input/components/chat-side-panel/components/SidePanelToggle';
import { IconButton } from '@/components/common/IconButton';
import { LineCounts } from '@/pages/permission-diff-review/components/LineCounts';
import { DemoCorner } from '@/pages/side-panel-diff-review/lib/demoCorner';
import { PanelView } from '@/pages/side-panel-diff-review/lib/diff-places/panelView';
import type { PanelsProps } from '@/pages/side-panel-diff-review/lib/interfaces/PanelsProps';
import { ChangeView } from './ChangeView';
import { DemoSidePanel } from './demo-side-panel/DemoSidePanel';
import { DemoStage } from './demo-stage/DemoStage';
import { SlidingColumn } from './SlidingColumn';

const PLACE = new PanelView();

// The option where the diff opens in the side panel, over what it shows, as a commit's view does.
export function PanelViewDemo() {
  return <DemoStage place={PLACE} Panels={PanelWithView} hint="Click Open diff, then go back with its arrow or Escape, pick a tab, or answer. Each takes you back to the side panel." />;
}

function PanelWithView({ session, diffFocusRef, onAnswer, onDiffClose, onTabPick, onPreviewToggle, onToggle }: PanelsProps) {
  const { sidePanel } = session.layout();
  const { run, widths } = session.now;
  const { path, additions, deletions } = run.latestChange();

  function handleBack() {
    onDiffClose();
  }

  // Escape goes back, unless something in the view took it first, and the chat, seeing it taken,
  // doesn't deny with it.
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onDiffClose();
  }

  return (
    <>
      <SlidingColumn open={sidePanel.open} width={sidePanel.width} covering={widths.covers()} showing={session.showing()}>
        <DemoSidePanel
          session={session}
          onTabPick={onTabPick}
          onPreviewToggle={onPreviewToggle}
          view={
            session.showsDiff() ? (
              // Focusable from a click, so Escape goes back from wherever you clicked in it.
              <div
                tabIndex={-1}
                onKeyDown={handleKeyDown}
                className="h-full animate-in bg-background duration-200 outline-none fade-in-0 slide-in-from-right-4 motion-reduce:animate-none"
              >
                <ChangeView
                  session={session}
                  header={
                    <header className={`flex shrink-0 items-center gap-1 pt-2.5 pb-2 pl-2 ${DemoCorner.CLEAR.two}`}>
                      <IconButton ref={diffFocusRef} label="Back from the diff" title="Back (Esc)" onClick={handleBack}>
                        <ArrowLeft size={14} aria-hidden="true" />
                      </IconButton>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <p title={path} className="truncate text-small font-medium text-foreground">
                          {path}
                        </p>
                        <LineCounts additions={additions} deletions={deletions} />
                      </div>
                    </header>
                  }
                  onAnswer={onAnswer}
                />
              </div>
            ) : undefined
          }
        />
      </SlidingColumn>
      <div className="absolute top-2 right-2 z-30">
        <SidePanelToggle open={sidePanel.open} onToggle={onToggle} />
      </div>
    </>
  );
}
