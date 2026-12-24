import { CommandMark } from '@/components/claude-input/components/CommandMark';
import { UsageFigure } from '@/pages/session-hardware-review/components/UsageFigure';
import { WordButton } from '@/pages/session-hardware-review/components/WordButton';
import type { SessionPart } from '@/pages/session-hardware-review/lib/interfaces/SessionPart';
import type { SessionProgram } from '@/pages/session-hardware-review/lib/interfaces/SessionProgram';
import { Loads } from '@/pages/session-hardware-review/lib/loads';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';
import { ProcessGroups } from '@/pages/session-hardware-review/lib/processGroups';
import { SessionParts } from '@/pages/session-hardware-review/lib/sessionParts';
import { ProcessLine } from './components/ProcessLine';

// A program that a part of the session runs (program), in what its row opens: how long it
// has run, and under it each of its processes, those alike on one line that opens to each
// (see ProcessLine). When the part runs several (named), each has a line of its own first,
// with its command and what it takes, as the row's own line can't name them all. A command
// can be stopped from here (onStop), as from its card in the chat; claude itself and the
// MCP servers can't. When the agent that started it (part) has ended, it says so, as
// that's what's easily missed. at is the moment it's shown at, on the simulation's clock,
// so many readings back (back), or now, when there's no stopping it any more.
//
// Its look: the command in 11px mono near-black after its square, its figures in 12px in
// the list's columns; the time and Stop on a line of 11px grey under it; the processes in
// 12px, 24px a line.
interface ProgramDetailsProps {
  part: SessionPart;
  program: SessionProgram;
  named: boolean;
  at: number;
  back: number | undefined;
  onStop: (key: string) => void;
}

export function ProgramDetails({ part, program, named, at, back, onStop }: ProgramDetailsProps) {
  const isCommand = SessionParts.isAgent(part);
  const load = Loads.at(program.history, back);
  const running = `Running ${LoadWords.duration(at - program.startedAt)}`;

  function handleStop() {
    onStop(program.key);
  }

  return (
    <li className="flex flex-col">
      {named ? (
        <div className="grid min-h-6 grid-cols-[minmax(0,1fr)_44px_58px] items-center gap-x-3">
          <span className="flex min-w-0 items-center gap-2">
            {isCommand ? <CommandMark state="running" /> : null}
            <span className="truncate font-mono text-caption text-foreground">{program.line}</span>
          </span>
          <UsageFigure words={LoadWords.cpu(load)} />
          <UsageFigure words={LoadWords.memory(load)} />
        </div>
      ) : null}
      <div className={named && isCommand ? 'pl-4' : ''}>
        {isCommand ? (
          <p className="text-caption text-muted-foreground tabular-nums">
            {part.state === 'working' ? running : `${running}, though its agent has ended`}
            {back === undefined ? (
              <>
                {' · '}
                <WordButton word="Stop" label={`Stop ${program.line}`} onClick={handleStop} />
              </>
            ) : null}
          </p>
        ) : null}
        <ul>
          {ProcessGroups.of(program.processes, back).map((group) => (
            <ProcessLine key={group.key} group={group} />
          ))}
        </ul>
      </div>
    </li>
  );
}
