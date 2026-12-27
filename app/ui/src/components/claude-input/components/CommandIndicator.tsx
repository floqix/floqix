import type { BackgroundCommand } from '@/lib/bridge';

// The square's colour for each state, as a subagent's dot is coloured (see AgentDot): the
// Claude Code extension for VS Code's busy green while it runs, the red once it failed,
// and the quiet grey once it finished or was stopped, as for a state a newer claude has that
// isn't here (QUIET).
const COLOURS = new Map([
  ['running', 'bg-agents-working'],
  ['failed', 'bg-destructive'],
]);
const QUIET = 'bg-status-quiet';

// A command's indicator wherever a subagent has its dot: an 8px square with 2px corners,
// the size of the dot (AgentDot), as the user asked, in the colour of the command's
// state, so the colour says the state and the shape says it's a command. It sits beside a
// command's name in the chat's commands dialog (see CommandsDialog) and on its card
// (see CommandCard), and beside how it's doing under its step in the conversation (see
// BackgroundCommandStep). Screen readers skip it, as the words beside it say the state.
interface CommandIndicatorProps {
  state: BackgroundCommand['state'];
}

export function CommandIndicator({ state }: CommandIndicatorProps) {
  return <span aria-hidden="true" className={`inline-block size-2 shrink-0 rounded-[2px] ${COLOURS.get(state) ?? QUIET}`} />;
}
