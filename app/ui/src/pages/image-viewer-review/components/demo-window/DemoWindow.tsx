import type { ReactNode } from 'react';
import { SidePanelToggle } from '@/components/claude-input/components/chat-side-panel/components/SidePanelToggle';
import type { DemoSession } from '@/pages/image-viewer-review/lib/demoSession';
import { DemoChat } from './components/demo-chat/DemoChat';
import { DemoSidePanel } from './components/demo-side-panel/DemoSidePanel';
import { SlidingColumn } from './components/SlidingColumn';
import { PanelWidths } from './lib/panelWidths';

// A demo's window without its sidebar: the chat of its session, and the side panel at its right,
// closed until you open it. Its column stays centred where it is with nothing beside the chat (see
// centre-column). over is what an option draws over all of it, such as a dialog, and imageTab what
// it puts in a tab of the side panel.
interface DemoWindowProps {
  session: DemoSession;
  over?: ReactNode;
  imageTab?: ReactNode;
}

export function DemoWindow({ session, over, imageTab }: DemoWindowProps) {
  const widths = PanelWidths.usePanelWidths();
  const open = session.isPanelOpen();
  const tab = session.tab();
  const covered = over !== undefined;

  return (
    <div ref={widths.windowRef} className="relative flex h-full overflow-hidden bg-background [--centre-home:50cqw] [--column-area-left:16px]">
      <DemoChat session={session} covered={covered || (open && widths.covers())} />
      <SlidingColumn open={open} width={widths.of(tab)} covering={widths.covers()} showing={tab}>
        <DemoSidePanel session={session} imageTab={imageTab} />
      </SlidingColumn>
      <div inert={covered} className="absolute top-2 right-2 z-30">
        <SidePanelToggle open={open} onToggle={session.togglePanel} />
      </div>
      {over}
    </div>
  );
}
