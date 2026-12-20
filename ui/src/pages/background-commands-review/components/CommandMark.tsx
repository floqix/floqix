import { TerminalSolid } from '@mynaui/icons-react';
import type { CommandState } from '../lib/backgroundDemo';

// The mark's colour for each state, the same as a subagent's dot (see AgentDot): the
// busy green while it runs, the red once it failed, and the quiet grey once it finished
// or was stopped. Colour says the state, and the shape says it's a command.
const COLOURS: Record<CommandState, string> = {
  running: 'text-agents-working',
  failed: 'text-destructive',
  finished: 'text-status-quiet',
  stopped: 'text-status-quiet',
};

// A command's mark wherever a subagent has its round dot: a filled terminal, 12px, or
// 14px where a subagent's row has its 8px dot (large), in the colour of the command's
// state. Screen readers skip it, as the words beside it say the state.
interface CommandMarkProps {
  state: CommandState;
  large?: boolean;
}

export function CommandMark({ state, large = false }: CommandMarkProps) {
  return <TerminalSolid size={large ? 14 : 12} aria-hidden="true" className={`shrink-0 ${COLOURS[state]}`} />;
}
