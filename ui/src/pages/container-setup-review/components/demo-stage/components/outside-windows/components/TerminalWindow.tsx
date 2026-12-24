import { useLayoutEffect, useRef } from 'react';
import { Terminal } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { PretendSetup } from '@/pages/container-setup-review/lib/pretendSetup';
import { SetupWords } from '@/pages/container-setup-review/lib/setupWords';

// A stand-in for a terminal on the other computer, where you'd paste the command the app
// gives you: Paste and run plays it, and prints what the real one does. Where that
// computer's firewall keeps the app out, a second button lets the port in, once the
// command has run. Its edge is near-black while there's something to do in it.
interface TerminalWindowProps {
  setup: PretendSetup;
}

export function TerminalWindow({ setup }: TerminalWindowProps) {
  const state = setup.state();
  const linesRef = useRef<HTMLDivElement>(null);
  const shut = state.command === 'finished' && !state.portOpen;
  const yours = state.part === 'start' && (state.command === 'ready' || shut);

  // The latest line stays in view, as in a terminal.
  useLayoutEffect(() => {
    const lines = linesRef.current;
    if (lines) lines.scrollTop = lines.scrollHeight;
  }, [state.terminal, state.command]);

  function handleRun() {
    setup.runCommand();
  }

  function handleLetPortIn() {
    setup.letPortIn();
  }

  return (
    <section aria-label="The other computer's terminal" className={`flex flex-col overflow-hidden rounded-[10px] border bg-card ${yours ? 'border-primary' : 'border-border'}`}>
      <div className="flex h-8 shrink-0 items-center gap-1.5 border-b border-border bg-block-header px-3 text-caption text-muted-foreground">
        <Terminal size={12} aria-hidden="true" className="shrink-0" />
        <span className="truncate">Terminal on {SetupWords.nameOf(state)}</span>
      </div>
      <div
        ref={linesRef}
        className="h-[148px] overflow-y-auto px-3 py-2 font-mono text-caption-relaxed text-muted-foreground [overflow-wrap:anywhere] [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
      >
        {state.terminal.map((line, index) => (
          <div key={index} className={line.kind === 'command' ? 'text-foreground' : ''}>
            {line.kind === 'command' && <span className="text-passive">$ </span>}
            {line.text}
          </div>
        ))}
        {state.command !== 'running' && (
          <div aria-hidden="true">
            <span className="text-passive">$ </span>
            <span className="inline-block h-3 w-[6px] translate-y-0.5 bg-passive" />
          </div>
        )}
      </div>
      <div className="flex shrink-0 gap-2 p-2">
        {shut ? (
          <button type="button" onClick={handleLetPortIn} className={DIALOG_BUTTONS_SMALL.primary}>
            Let port {state.port} in
          </button>
        ) : (
          <button type="button" disabled={state.command !== 'ready'} onClick={handleRun} className={DIALOG_BUTTONS_SMALL.primary}>
            Paste and run
          </button>
        )}
      </div>
    </section>
  );
}
