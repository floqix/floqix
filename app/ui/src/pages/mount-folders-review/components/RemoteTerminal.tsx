import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { DemoContainer } from '../lib/demo-container/demoContainer';

// The terminal of a demo's remote host, under the demo, where you'd paste the command that the app
// gives you: Run the command does so, once the command shows in the demo with every folder you've
// chosen, and what it prints, Docker's own words where it fails, shows under the prompt. It's drawn
// as the command's box is (see CommandBox), headed by the host's name.
interface RemoteTerminalProps {
  container: DemoContainer;
}

export function RemoteTerminal({ container }: RemoteTerminalProps) {
  const lines = container.terminalLines();

  function handleRun() {
    container.runCommand();
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex h-9 items-center justify-between gap-2 border-b border-border bg-block-header pr-1 pl-3">
        <p className="min-w-0 truncate text-small text-muted-foreground">Terminal on {container.machine.address}</p>
        <button type="button" disabled={!container.canRunCommand()} onClick={handleRun} className={DIALOG_BUTTONS_SMALL.secondary}>
          Run the command
        </button>
      </div>
      <div role="log" aria-label={`What the command printed on ${container.machine.address}`} className="flex min-h-[38px] flex-col px-3 py-2 font-mono text-small-relaxed text-foreground [overflow-wrap:anywhere]">
        {lines.length === 0 ? (
          <p className="text-muted-foreground">you@{container.machine.address}:~$</p>
        ) : (
          lines.map((line) => <p key={line}>{line}</p>)
        )}
      </div>
    </div>
  );
}
