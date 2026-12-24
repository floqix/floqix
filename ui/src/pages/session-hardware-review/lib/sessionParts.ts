import type { Load } from '@/pages/session-hardware-review/lib/interfaces/Load';
import type { SessionPart } from '@/pages/session-hardware-review/lib/interfaces/SessionPart';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';
import { Loads } from './loads';

// What the demos work out from the parts of a session (see SessionPart), now or, where one
// asks, so many readings back from the newest (back).
export class SessionParts {
  // How many readings a part is ranked by, so one short burst doesn't move it: 10 seconds.
  private static readonly RANKED_OVER = 5;

  // Whether a part is an agent, the main one or a subagent, whose programs are the commands
  // it runs.
  static isAgent(part: SessionPart) {
    return part.kind === 'main' || part.kind === 'subagent';
  }

  // Whether a part belongs among those using the machine: it's at work, or something it
  // started still runs, or it's the main agent, which never ends.
  static takesSomething(part: SessionPart) {
    return part.kind === 'main' || part.state === 'working' || Loads.at(part.history).memory > 0;
  }

  // Whether a part is the main agent between turns, when Claude waits for you.
  static waits(part: SessionPart) {
    return part.kind === 'main' && part.state !== 'working';
  }

  // The keys of parts by how much of the machine each takes (by, its CPU or its memory), the
  // most first, and those that run nothing now after them.
  static busiest(parts: readonly SessionPart[], by: keyof Load) {
    return parts.toSorted((first, second) => SessionParts.ofLate(second, by) - SessionParts.ofLate(first, by)).map((part) => part.key);
  }

  // The programs of a part that ran then: those that held memory.
  static running(part: SessionPart, back?: number) {
    return part.programs.filter((program) => Loads.at(program.history, back).memory > 0);
  }

  // The commands an agent ran before, which have ended, the newest first.
  static earlier(part: SessionPart) {
    return part.programs.filter((program) => program.endedAt !== undefined);
  }

  // The agents that have ended while a command they started still runs.
  static leftRunning(parts: readonly SessionPart[]) {
    return parts.filter((part) => part.kind === 'subagent' && part.state !== 'working' && SessionParts.running(part).length > 0);
  }

  // What the session runs now, counted: '3 agents', '4 commands' and '33 processes'.
  static counts(parts: readonly SessionPart[]) {
    const agents = parts.filter((part) => part.kind === 'subagent' && part.state === 'working').length;
    const commands = parts.filter((part) => SessionParts.isAgent(part)).flatMap((part) => SessionParts.running(part)).length;
    const processes = parts.flatMap((part) => SessionParts.running(part)).flatMap((program) => program.processes).length;
    return [
      agents > 0 ? LoadWords.counted(agents, 'agent') : '',
      commands > 0 ? LoadWords.counted(commands, 'command') : 'No commands running',
      LoadWords.counted(processes, 'process'),
    ].filter(Boolean);
  }

  // What a part was doing, for the line under its name: an agent's command (command), or
  // how many it ran, after words that say so when the agent itself has ended (words); that
  // it ran none, or waits for you; or, for what isn't an agent, what it's there for.
  static doing(part: SessionPart, back?: number): { words: string; command?: string } {
    if (!SessionParts.isAgent(part)) return { words: part.detail };
    const running = SessionParts.running(part, back);
    const still = part.state === 'working' ? '' : 'Still running: ';
    if (running.length === 0) return { words: SessionParts.waits(part) ? 'Waiting for you' : 'No command running' };
    if (running.length > 1) return { words: `${still}${LoadWords.counted(running.length, 'command')}` };
    return { words: still, command: running[0].line };
  }

  // What a part's figures leave out, in sentences, for what its row opens.
  static unmeasured(part: SessionPart) {
    if (part.kind === 'claude') return ['Every agent thinks, reads and edits inside this one process, so what it uses can’t be split between them.'];
    if (part.kind === 'servers') return [];
    return [
      part.programs.length === 0 ? 'What it reads and edits counts under Claude Code.' : '',
      part.shortCommands > 0 ? `${LoadWords.counted(part.shortCommands, 'command')} ended too soon to measure.` : '',
    ].filter(Boolean);
  }

  // How much a part that runs now took of late, on average (by), or less than nothing for
  // one that runs nothing.
  private static ofLate(part: SessionPart, by: keyof Load) {
    if (Loads.at(part.history).memory === 0) return -1;
    const readings = part.history.slice(-SessionParts.RANKED_OVER).filter((load) => load.memory > 0);
    return Loads.sum(readings)[by] / readings.length;
  }
}
