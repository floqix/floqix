import type { SubagentSummary } from '@/components/claude-input/lib/interfaces/SubagentSummary';
import type { SummaryStateChoices } from '@/components/claude-input/lib/summary-state/SummaryStateChoices';

// What the pill says of the subagents when you point at it, as the Claude Code extension
// for VS Code words it.
const TITLES: SummaryStateChoices<string> = {
  running: 'Agents are working · Click to open the agent map',
  failed: 'An agent failed · Click to open the agent map',
  idle: 'Click to open the agent map',
};

// The dot's colour: the extension's busy green while one works, the red once one
// failed, and the quiet grey otherwise.
const DOTS: SummaryStateChoices<string> = {
  running: 'bg-agents-working',
  failed: 'bg-destructive',
  idle: 'bg-status-quiet',
};

// The button that opens the chat's map of its subagents (onOpen; see AgentMap), in the
// row under the text box, as the Claude Code extension for VS Code shows its subagents
// under its message box, as the user asked. Once the conversation has started a subagent
// (agents, see Subagents.summary), it's the extension's pill: a 6px dot in the colour of
// their state, then how many are at work, "2 agents", or "0 agents" once none is, in the
// chat's grey 11px text, 4px apart. It's 18px tall and fully round, 8px in at the sides,
// on a quiet grey that darkens while pointed at, 6px after what's before it (4px, and
// the row's 2px gap). In a row that's out of room, it says only "2" after the dot (see
// RowFit), and in one under 28rem wide, it's 6px in at the sides. Pointing at it says their
// state, and a screen reader hears the count with it. Keyboard focus shows a 2px grey
// outline 2px out.
interface AgentsPillProps {
  agents: SubagentSummary | undefined;
  onOpen: () => void;
}

export function AgentsPill({ agents, onOpen }: AgentsPillProps) {
  if (!agents) return null;
  const word = agents.working === 1 ? 'agent' : 'agents';
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={`${agents.working} ${word} · ${agents.state.pick(TITLES)}`}
      title={agents.state.pick(TITLES)}
      onClick={onOpen}
      className="ml-1 flex h-[18px] shrink-0 cursor-pointer items-center gap-1 rounded-full bg-secondary text-chat-muted outline-none select-none transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-agents-pill-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none @md:px-2 @max-md:px-1.5"
    >
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${agents.state.pick(DOTS)}`} />
      <span className="text-caption whitespace-nowrap tabular-nums">
        {agents.working}
        <span className="in-data-[without~=words]:hidden"> {word}</span>
      </span>
    </button>
  );
}
