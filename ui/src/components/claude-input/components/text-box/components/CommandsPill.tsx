import type { CommandsSummary } from '@/components/claude-input/lib/interfaces/CommandsSummary';

// What the pill says of the commands when you point at it.
const TITLES: Record<CommandsSummary['state'], string> = {
  running: 'Commands are running in the background · Click to see them',
  failed: 'A command failed · Click to see them',
  idle: 'Click to see the commands Claude ran in the background',
};

// The square's colour: the busy green while one runs, the red once one failed, and the
// quiet grey otherwise, as the agents pill colours its dot (see AgentsPill).
const SQUARES: Record<CommandsSummary['state'], string> = {
  running: 'bg-agents-working',
  failed: 'bg-destructive',
  idle: 'bg-status-quiet',
};

// The button that opens the dialog that lists the commands Claude ran in the background
// (onOpen; see CommandsDialog), after the agents pill, as the user picked from a design
// review: once the conversation has run a command in the background (commands, see
// BackgroundCommands.summary), the agents pill's look with a 6px square in place of its
// round dot, the size of the dot, as the user asked, so the two kinds read apart by
// shape and alike by colour. It counts the commands running, "2 commands", or "0
// commands" once none is. It's 18px tall and fully round, 8px in at the sides, on a quiet
// grey that darkens while pointed at, 4px after the agents pill. Pointing at it says
// their state, and a screen reader hears the count with it. Keyboard focus shows a 2px
// grey outline 2px out.
interface CommandsPillProps {
  commands: CommandsSummary | undefined;
  onOpen: () => void;
}

export function CommandsPill({ commands, onOpen }: CommandsPillProps) {
  if (!commands) return null;
  const count = `${commands.running} ${commands.running === 1 ? 'command' : 'commands'}`;

  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={`${count} · ${TITLES[commands.state]}`}
      title={TITLES[commands.state]}
      onClick={handleClick}
      className="ml-1 flex h-[18px] shrink-0 cursor-pointer items-center gap-1 rounded-full bg-secondary px-2 text-chat-muted outline-none select-none transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-agents-pill-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
    >
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-[1.5px] ${SQUARES[commands.state]}`} />
      <span className="text-caption whitespace-nowrap tabular-nums">{count}</span>
    </button>
  );
}
