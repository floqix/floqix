import { TerminalSolid } from '@mynaui/icons-react';
import type { DemoCommand } from '../lib/interfaces/DemoCommand';
import { BackgroundDemo } from '../lib/backgroundDemo';

// The pill beside the agents pill (AgentsPill) for the commands in the background, in
// its look: 18px tall and fully round, on the quiet grey that darkens while pointed at,
// 8px in at the sides, with the count in the chat's grey 11px. Where the agents pill has
// its round dot, this has the filled terminal (see CommandMark), in the same colours:
// green while one runs, red once one failed and none runs, grey otherwise. It counts the
// commands running, "2 commands", and "0 commands" once all have ended, as the agents
// pill counts. Pointing at it says the state. open says whether what it opens is open,
// for screen readers, and onOpen opens or closes it.
interface CommandsPillProps {
  commands: DemoCommand[];
  open?: boolean;
  onOpen: () => void;
}

export function CommandsPill({ commands, open, onOpen }: CommandsPillProps) {
  if (commands.length === 0) return null;
  const running = BackgroundDemo.running(commands);
  const failed = commands.some((each) => each.state === 'failed');
  const tone = running > 0 ? 'text-agents-working' : failed ? 'text-destructive' : 'text-status-quiet';
  const count = `${running} ${running === 1 ? 'command' : 'commands'}`;
  const state = running > 0 ? 'Commands are running in the background' : failed ? 'A command failed' : 'No commands are running';
  const title = `${state} · Click to see them`;

  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      aria-expanded={open}
      aria-label={`${count} · ${state}`}
      title={title}
      onClick={handleClick}
      className="ml-1 flex h-[18px] shrink-0 cursor-pointer items-center gap-1 rounded-full bg-secondary px-2 text-chat-muted outline-none select-none transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-agents-pill-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
    >
      <TerminalSolid size={11} aria-hidden="true" className={`shrink-0 ${tone}`} />
      <span className="text-caption whitespace-nowrap tabular-nums">{count}</span>
    </button>
  );
}
