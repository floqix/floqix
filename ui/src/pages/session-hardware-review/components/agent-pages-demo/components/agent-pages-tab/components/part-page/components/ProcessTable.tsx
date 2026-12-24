import { CommandMark } from '@/components/claude-input/components/CommandMark';
import type { SessionPart } from '@/pages/session-hardware-review/lib/interfaces/SessionPart';
import type { SessionProgram } from '@/pages/session-hardware-review/lib/interfaces/SessionProgram';
import { Loads } from '@/pages/session-hardware-review/lib/loads';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';
import { SessionParts } from '@/pages/session-hardware-review/lib/sessionParts';

// The table's columns: the name, the process ID, the CPU and the memory. Kept whole for
// Tailwind to find.
const COLUMNS = 'grid grid-cols-[minmax(0,1fr)_44px_40px_58px] items-center gap-x-3';

// Every process of what a part of the session runs (programs, of part), under a caption
// (title), as they were so many readings back (back), or now: each command with what it
// takes in all, how long it has run and a button to stop it (onStop), then each of its
// processes on a line of its own, with its process ID, the busiest first. at is the moment
// it shows, on the simulation's clock.
//
// Its look: the caption in 12px medium grey over heads in 11px grey; a command in the 11px
// mono font in near-black after its square; its processes 24px a line in 12px, the program
// near-black and what it's for grey, 16px in; the process IDs in light grey.
interface ProcessTableProps {
  title: string;
  part: SessionPart;
  programs: readonly SessionProgram[];
  at: number;
  back: number | undefined;
  onStop: (key: string) => void;
}

export function ProcessTable({ title, part, programs, at, back, onStop }: ProcessTableProps) {
  const areCommands = SessionParts.isAgent(part);

  return (
    <section className="flex flex-col gap-1">
      <div className={`${COLUMNS} text-right text-caption text-muted-foreground`}>
        <h3 className="truncate text-left text-small font-medium tabular-nums">{title}</h3>
        <span>PID</span>
        <span>CPU</span>
        <span>Memory</span>
      </div>
      <ul className="flex flex-col gap-3">
        {programs.map((program) => {
          const load = Loads.at(program.history, back);
          const processes = program.processes
            .map((process) => ({ process, load: Loads.at(process.history, back) }))
            .toSorted((first, second) => second.load.memory - first.load.memory);
          return (
            <li key={program.key} className="flex flex-col">
              {areCommands ? (
                <>
                  <div className={`${COLUMNS} min-h-6`}>
                    <span className="col-span-2 flex min-w-0 items-center gap-2">
                      <CommandMark state="running" />
                      <span className="truncate font-mono text-caption text-foreground">{program.line}</span>
                    </span>
                    <span className="text-right text-small text-foreground tabular-nums">{LoadWords.cpu(load)}</span>
                    <span className="text-right text-small text-foreground tabular-nums">{LoadWords.memory(load)}</span>
                  </div>
                  <p className="pl-4 text-caption text-muted-foreground tabular-nums">
                    Running {LoadWords.duration(at - program.startedAt)}
                    {part.state === 'working' ? '' : ', though its agent has ended'}
                    {back === undefined ? (
                      <>
                        {' · '}
                        <button
                          type="button"
                          aria-label={`Stop ${program.line}`}
                          onClick={() => onStop(program.key)}
                          className="cursor-pointer rounded-xs font-medium text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
                        >
                          Stop
                        </button>
                      </>
                    ) : null}
                  </p>
                </>
              ) : null}
              <ul className={areCommands ? 'pl-4' : ''}>
                {processes.map(({ process, load: taken }) => (
                  <li key={process.pid} className={`${COLUMNS} h-6 text-small tabular-nums`}>
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span className="shrink-0 text-foreground">{process.name}</span>
                      <span className="truncate text-muted-foreground">{process.detail}</span>
                    </span>
                    <span className="text-right text-caption text-passive">{process.pid}</span>
                    <span className="text-right text-foreground">{LoadWords.cpu(taken)}</span>
                    <span className="text-right text-foreground">{LoadWords.memory(taken)}</span>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
