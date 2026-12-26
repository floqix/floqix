import { useCallback, useRef, type ComponentType, type CSSProperties, type KeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import { SidePanelShortcut } from '@/components/claude-input/lib/sidePanelShortcut';
import { StopKeys } from '@/components/claude-input/lib/stopKeys';
import type { Answer } from '@/pages/permission-diff-review/lib/interfaces/PromptedChatProps';
import type { DemoSession } from '@/pages/side-panel-diff-review/lib/demo-session/demoSession';
import type { SidePanelTab } from '@/pages/side-panel-diff-review/lib/interfaces/PanelState';
import type { PanelsProps } from '@/pages/side-panel-diff-review/lib/interfaces/PanelsProps';
import { DemoChat } from './components/DemoChat';

// The centre panel of a demo's window: the chat of its session, and at its right what the option
// draws there (Panels). Whatever you do in it hands the session, as it then is, to onChange.
//
// Its keys are the app's: Escape or Ctrl+C denies what Claude asks for, or stops Claude, and
// Ctrl+Shift+B opens and closes the side panel. While something covers the chat, Escape closes that
// instead. The focus goes to the diff as you open it, and back to what opened it as you close it.
interface DemoWindowProps {
  session: DemoSession;
  Panels: ComponentType<PanelsProps>;
  onChange: (session: DemoSession) => void;
}

export function DemoWindow({ session, Panels, onChange }: DemoWindowProps) {
  const windowRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const diffFocus = useRef<HTMLElement | null>(null);
  const diffFocusRef = useCallback((element: HTMLElement | null) => {
    diffFocus.current = element;
  }, []);
  const { run, widths } = session.now;
  const { sidePanel, diff } = session.layout();
  const covered = widths.covers() && (sidePanel.open || diff.open);
  // The conversation's column stays centred where it is with nothing beside the chat (see
  // centre-column).
  const column: CSSProperties & Record<'--centre-home' | '--column-area-left', string> = {
    '--centre-home': `${widths.room / 2}px`,
    '--column-area-left': '16px',
  };

  function handleDiffToggle() {
    if (session.showsDiff()) {
      onChange(session.diffClosed());
      return;
    }
    flushSync(() => onChange(session.diffOpened()));
    diffFocus.current?.focus({ preventScroll: true });
  }

  function handleDiffClose() {
    flushSync(() => onChange(session.diffClosed()));
    openerRef.current?.focus({ preventScroll: true });
  }

  function handleAnswer(answer: Answer) {
    onChange(session.answered(answer));
  }

  function handleStop() {
    onChange(session.stopped());
  }

  function handleTabPick(tab: SidePanelTab) {
    onChange(session.tabPicked(tab));
  }

  function handlePreviewToggle() {
    onChange(session.previewToggled());
  }

  function handleToggle() {
    onChange(session.sidePanelToggled());
  }

  // The window takes the focus when what had it is closed with the side panel, so its keys go on
  // working.
  function toggleFromKeys() {
    flushSync(handleToggle);
    if (document.activeElement === document.body || document.activeElement?.closest('[inert]')) windowRef.current?.focus({ preventScroll: true });
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.defaultPrevented) return;
    if (SidePanelShortcut.matches(event.nativeEvent)) {
      event.preventDefault();
      toggleFromKeys();
    } else if (event.key === 'Escape' && covered) {
      event.preventDefault();
      if (session.showsDiff()) handleDiffClose();
      else toggleFromKeys();
    } else if (run.workingSince() !== null && StopKeys.isStopKey(event.nativeEvent)) {
      event.preventDefault();
      if (run.phase === 'asking') handleAnswer('deny');
      else handleStop();
    }
  }

  return (
    <div
      ref={windowRef}
      role="group"
      aria-label="Chat and side panel"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="relative flex h-full overflow-hidden bg-background outline-none"
      style={column}
    >
      <DemoChat session={session} covered={covered} openerRef={openerRef} onAnswer={handleAnswer} onStop={handleStop} onDiffToggle={handleDiffToggle} />
      <Panels
        session={session}
        diffFocusRef={diffFocusRef}
        onAnswer={handleAnswer}
        onDiffClose={handleDiffClose}
        onTabPick={handleTabPick}
        onPreviewToggle={handlePreviewToggle}
        onToggle={handleToggle}
      />
    </div>
  );
}
