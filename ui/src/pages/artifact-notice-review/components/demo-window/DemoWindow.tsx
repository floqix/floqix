import { useRef } from 'react';
import type { ReactNode } from 'react';
import { Minus, Square, X } from '@mynaui/icons-react';
import { SidePanelToggle } from '@/components/claude-input/components/chat-side-panel/components/SidePanelToggle';
import type { ReportedArtifact } from '@/lib/bridge';
import { DemoChat } from '../../lib/demoChat';
import { DemoConversation } from './components/DemoConversation';
import { DemoPanel } from './components/DemoPanel';
import { DemoSidebar } from './components/DemoSidebar';
import { DemoTextBox } from './components/DemoTextBox';

// A small copy of the app's window on Windows, for a demo to show in place how you hear
// of what Claude made: the title bar, its buttons drawn but doing nothing; the sidebar;
// and the centre panel, with the made-up chat (chat; see DemoChat) and its text box, the
// side panel at its right, which slides open as the app's does, and the side panel's
// button in its top right corner, the app's own (SidePanelToggle), which opens and
// closes it. The chat plays the first time most of the window comes into view (see
// DemoChat.usePlayInView).
//
// A demo puts its parts in five places: on the side panel's button (onButton), such as
// a count in its corner; under it (underButton), such as a note; in the text box's row
// where the agents and commands pills go (afterPills); in place of the step that
// reports a commit or pull request in the conversation (reportLine), which then stays in
// view under "Worked for" once Claude answers; and in a layer over the centre panel
// (overPanel), which takes no clicks.
interface DemoWindowProps {
  chat: DemoChat;
  onButton?: ReactNode;
  underButton?: ReactNode;
  afterPills?: ReactNode;
  reportLine?: (artifact: ReportedArtifact) => ReactNode;
  overPanel?: ReactNode;
}

export function DemoWindow({ chat, onButton, underButton, afterPills, reportLine, overPanel }: DemoWindowProps) {
  const frame = useRef<HTMLDivElement>(null);
  DemoChat.usePlayInView(chat, frame);

  function handleToggle() {
    chat.togglePanel();
  }

  return (
    <div ref={frame} className="relative flex h-[460px] flex-col overflow-hidden rounded-[10px] border border-border bg-sidebar select-none">
      <div aria-hidden="true" className="flex h-9 shrink-0 items-center justify-end">
        <span className="grid h-full w-[46px] place-items-center text-muted-foreground">
          <Minus size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} />
        </span>
        <span className="grid h-full w-[46px] place-items-center text-muted-foreground">
          <Square size={12} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} />
        </span>
        <span className="grid h-full w-[46px] place-items-center text-muted-foreground">
          <X size={14} />
        </span>
      </div>

      <div className="flex min-h-0 flex-1">
        <DemoSidebar working={chat.isWorking()} />

        <div className="relative mr-2 mb-2 flex min-w-0 flex-1 overflow-hidden rounded-[12px] bg-background">
          <div className="flex min-w-0 flex-1 flex-col">
            <DemoConversation chat={chat} reportLine={reportLine} />
            <DemoTextBox afterPills={afterPills} />
          </div>
          <DemoPanel open={chat.isPanelOpen()} artifacts={chat.artifacts()} listKey={chat.listKey()} lit={chat.litOnDraw()} />
          <div className="absolute top-2 right-2 z-30">
            <div className="relative">
              <SidePanelToggle open={chat.isPanelOpen()} onToggle={handleToggle} />
              {onButton}
            </div>
            {underButton ? <div className="absolute top-full right-0 mt-1.5">{underButton}</div> : null}
          </div>
          {overPanel ? <div className="pointer-events-none absolute inset-0 z-40">{overPanel}</div> : null}
        </div>
      </div>
    </div>
  );
}
