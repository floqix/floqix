import { SidePanelToggle } from '@/components/claude-input/components/chat-side-panel/components/SidePanelToggle';
import { ChangeView } from '@/pages/side-panel-diff-review/components/ChangeView';
import { DemoSidePanel } from '@/pages/side-panel-diff-review/components/demo-side-panel/DemoSidePanel';
import { SlidingColumn } from '@/pages/side-panel-diff-review/components/SlidingColumn';
import type { PanelsProps } from '@/pages/side-panel-diff-review/lib/interfaces/PanelsProps';
import { ColumnHeader } from './components/ColumnHeader';

// The diff in a column of its own, between the chat and the side panel, or in the side panel's
// place, whichever the option's layout says. In its place, the side panel slides out as the diff
// slides in, with its button, and back as the diff closes.
export function DiffColumnPanels({ session, diffFocusRef, onAnswer, onDiffClose, onTabPick, onPreviewToggle, onToggle }: PanelsProps) {
  const { sidePanel, diff, toggle } = session.layout();
  const covering = session.now.widths.covers();
  const showing = session.showing();

  return (
    <>
      <SlidingColumn open={diff.open} width={diff.width} covering={covering} showing={showing}>
        <div className={`h-full border-border ${covering ? '' : 'border-l'}`}>
          <ChangeView
            session={session}
            header={<ColumnHeader run={session.now.run} underToggle={toggle && !sidePanel.open} onClose={onDiffClose} />}
            boxRef={diffFocusRef}
            onAnswer={onAnswer}
          />
        </div>
      </SlidingColumn>
      <SlidingColumn open={sidePanel.open} width={sidePanel.width} covering={covering} showing={showing}>
        <DemoSidePanel session={session} onTabPick={onTabPick} onPreviewToggle={onPreviewToggle} />
      </SlidingColumn>
      {toggle && (
        <div className="absolute top-2 right-2 z-30">
          <SidePanelToggle open={sidePanel.open} onToggle={onToggle} />
        </div>
      )}
    </>
  );
}
