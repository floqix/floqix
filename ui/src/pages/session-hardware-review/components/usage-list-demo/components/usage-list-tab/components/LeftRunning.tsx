import { CommandMark } from '@/components/claude-input/components/CommandMark';
import { WordButton } from '@/pages/session-hardware-review/components/WordButton';
import type { SessionPart } from '@/pages/session-hardware-review/lib/interfaces/SessionPart';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';
import { SessionParts } from '@/pages/session-hardware-review/lib/sessionParts';

// A banner over option A's list that says commands still run though the agents that
// started them have ended (parts, those agents), such as a server nobody needs any more:
// what people ask about most, and easily missed, as such a command often sits far down the
// list, doing little but holding memory. Show goes to them in the list (onShow). It says
// what is, not that it's wrong, as an agent may have left a command running on purpose.
//
// Its look: a quiet grey banner with 8px corners: the square of a command that runs, the
// words in 12px near-black, and Show in medium grey at the right.
interface LeftRunningProps {
  parts: readonly SessionPart[];
  onShow: () => void;
}

export function LeftRunning({ parts, onShow }: LeftRunningProps) {
  const commands = parts.flatMap((part) => SessionParts.running(part)).length;
  const words = `${LoadWords.counted(commands, 'command')} still ${commands === 1 ? 'runs' : 'run'} after ${commands === 1 ? 'its agent' : 'their agents'} ended`;

  return (
    <p className="mx-2 flex shrink-0 items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-small text-foreground tabular-nums">
      <CommandMark state="running" />
      <span className="min-w-0 flex-1 text-pretty">{words}</span>
      <WordButton word="Show" label={`Show ${commands === 1 ? 'it' : 'them'} in the list`} onClick={onShow} />
    </p>
  );
}
