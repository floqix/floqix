import { CommandMark } from '@/components/claude-input/components/CommandMark';
import type { SessionProgram } from '@/pages/session-hardware-review/lib/interfaces/SessionProgram';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';

// Commands an agent ran before, which have ended (commands), a line each, with how long
// each ran and the most it took, as what it takes now is nothing. Whoever draws it says
// over the figures that they're peaks.
//
// Its look: each line 24px tall, the command in the 11px mono font in grey after its
// square, cut short to fit, how long it ran in light grey, and the figures in 12px grey,
// in the lists' columns.
interface CommandPeaksProps {
  commands: readonly SessionProgram[];
}

export function CommandPeaks({ commands }: CommandPeaksProps) {
  return (
    <ul className="flex flex-col">
      {commands.map((command) => (
        <li key={command.key} className="grid h-6 grid-cols-[minmax(0,1fr)_44px_58px] items-center gap-x-3">
          <span className="flex min-w-0 items-center gap-2">
            <CommandMark state="finished" />
            <span className="truncate font-mono text-caption text-muted-foreground">{command.line}</span>
            <span className="shrink-0 text-caption text-passive tabular-nums">{LoadWords.duration((command.endedAt ?? 0) - command.startedAt)}</span>
          </span>
          <span className="text-right text-small text-muted-foreground tabular-nums">{LoadWords.cpu(command.peak)}</span>
          <span className="text-right text-small text-muted-foreground tabular-nums">{LoadWords.memory(command.peak)}</span>
        </li>
      ))}
    </ul>
  );
}
