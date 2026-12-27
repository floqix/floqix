import type { AgentStateChoices } from '@/components/claude-input/lib/agent-state/AgentStateChoices';
import type { AgentState } from '@/components/claude-input/lib/agent-state/agentState';

// The dot's colour for each state: the Claude Code extension for VS Code's busy green
// while a subagent works, the red once it failed, and the quiet grey once it's done or
// stopped, as the extension colours a subagent's dot.
const COLOURS: AgentStateChoices<string> = {
  working: 'bg-agents-working',
  failed: 'bg-destructive',
  finished: 'bg-status-quiet',
  stopped: 'bg-status-quiet',
};

// An 8px dot in the colour of a subagent's state (see AgentState), beside its name in
// the chat's map of its subagents (see AgentMap) and beside how a subagent in the
// background is doing, under its call in the conversation (see AgentStep). Screen
// readers skip it, as the words beside it say the state.
interface AgentDotProps {
  state: AgentState;
}

export function AgentDot({ state }: AgentDotProps) {
  return <span aria-hidden="true" className={`inline-block size-2 shrink-0 rounded-full ${state.pick(COLOURS)}`} />;
}
