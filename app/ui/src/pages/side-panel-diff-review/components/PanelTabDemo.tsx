import { SidePanelToggle } from '@/components/claude-input/components/chat-side-panel/components/SidePanelToggle';
import { LineCounts } from '@/pages/permission-diff-review/components/LineCounts';
import { DemoCorner } from '@/pages/side-panel-diff-review/lib/demoCorner';
import { PanelTab } from '@/pages/side-panel-diff-review/lib/diff-places/panelTab';
import type { PanelsProps } from '@/pages/side-panel-diff-review/lib/interfaces/PanelsProps';
import { AnswerNote } from './AnswerNote';
import { ChangeView } from './ChangeView';
import { DemoSidePanel } from './demo-side-panel/DemoSidePanel';
import { DemoStage } from './demo-stage/DemoStage';
import { SlidingColumn } from './SlidingColumn';

const PLACE = new PanelTab();

// The option where the side panel has a tab for the change Claude asks about, Changes.
export function PanelTabDemo() {
  return <DemoStage place={PLACE} Panels={PanelWithTab} hint="Click Open diff once, then allow all three changes: the tab goes on to each. The other tabs are as you left them." />;
}

function PanelWithTab({ session, diffFocusRef, onAnswer, onTabPick, onPreviewToggle, onToggle }: PanelsProps) {
  const { sidePanel } = session.layout();
  const { run, widths } = session.now;
  const { path, additions, deletions } = run.latestChange();

  return (
    <>
      <SlidingColumn open={sidePanel.open} width={sidePanel.width} covering={widths.covers()} showing={session.showing()}>
        <DemoSidePanel
          session={session}
          onTabPick={onTabPick}
          onPreviewToggle={onPreviewToggle}
          changes={
            <ChangeView
              session={session}
              header={
                <header className={`flex shrink-0 flex-col pt-2.5 pb-3 pl-4 ${DemoCorner.CLEAR.three}`}>
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-subtitle text-foreground">Changes</h2>
                    <AnswerNote run={run} />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <p title={path} className="min-w-0 truncate text-small text-muted-foreground">
                      {path}
                    </p>
                    <LineCounts additions={additions} deletions={deletions} />
                  </div>
                </header>
              }
              boxRef={diffFocusRef}
              onAnswer={onAnswer}
            />
          }
        />
      </SlidingColumn>
      <div className="absolute top-2 right-2 z-30">
        <SidePanelToggle open={sidePanel.open} onToggle={onToggle} />
      </div>
    </>
  );
}
