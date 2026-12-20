import { TerminalSolid } from '@mynaui/icons-react';
import type { SubagentSummary } from '@/components/claude-input/lib/interfaces/SubagentSummary';
import { BackgroundDemo } from '../../../lib/backgroundDemo';
import type { DemoCommand } from '../../../lib/interfaces/DemoCommand';

// The subagents' dot, in the agents pill's colours.
const DOTS = { running: 'bg-agents-working', failed: 'bg-destructive', idle: 'bg-status-quiet' };

// The agents pill (AgentsPill) grown to count the commands too, in its look: 18px tall
// and fully round, on the quiet grey that darkens while pointed at, in the chat's grey
// 11px. Each kind keeps its own mark and colour: the subagents' round dot, then, after a
// middle dot, the commands' filled terminal (see CommandMark), each green while one of
// its kind is at work, red once one failed, and grey otherwise: "● 1 agent · ▪ 2
// commands". Once one of a kind has started, its half shows. A click opens the map of
// both (onOpen).
interface BackgroundPillProps {
  agents: SubagentSummary;
  commands: DemoCommand[];
  onOpen: () => void;
}

export function BackgroundPill({ agents, commands, onOpen }: BackgroundPillProps) {
  const running = BackgroundDemo.running(commands);
  const failed = commands.some((each) => each.state === 'failed');
  const tone = running > 0 ? 'text-agents-working' : failed ? 'text-destructive' : 'text-status-quiet';
  const agentCount = `${agents.working} ${agents.working === 1 ? 'agent' : 'agents'}`;
  const commandCount = `${running} ${running === 1 ? 'command' : 'commands'}`;
  const label = [agentCount, commands.length > 0 ? commandCount : undefined].filter((part) => part !== undefined).join(', ');

  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={`${label} · Click to open the agent map`}
      title="Click to open the agent map"
      onClick={handleClick}
      className="ml-1 flex h-[18px] shrink-0 cursor-pointer items-center gap-1 rounded-full bg-secondary px-2 text-chat-muted outline-none select-none transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-agents-pill-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
    >
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${DOTS[agents.state]}`} />
      <span className="text-caption whitespace-nowrap tabular-nums">{agentCount}</span>
      {commands.length > 0 && (
        <>
          <span aria-hidden="true" className="text-caption">
            ·
          </span>
          <TerminalSolid size={11} aria-hidden="true" className={`shrink-0 ${tone}`} />
          <span className="text-caption whitespace-nowrap tabular-nums">{commandCount}</span>
        </>
      )}
    </button>
  );
}
