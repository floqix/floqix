import type { Load } from '@/pages/session-hardware-review/lib/interfaces/Load';
import type { SessionPart } from '@/pages/session-hardware-review/lib/interfaces/SessionPart';
import type { SessionProcess } from '@/pages/session-hardware-review/lib/interfaces/SessionProcess';
import { Loads } from '@/pages/session-hardware-review/lib/loads';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';
import { ProcessGroups } from '@/pages/session-hardware-review/lib/processGroups';
import { SessionParts } from '@/pages/session-hardware-review/lib/sessionParts';
import { BandTones } from './bandTones';
import type { Band } from './interfaces/Band';

// The bands option B's graph splits into (see Band): a session's, one for each of its
// agents, or one part's, one for each program its processes run.
export class SessionBands {
  // A session's (parts), in the colours handed out (tones): grey at the bottom for claude
  // itself and the MCP servers, which every agent shares, then the agents that have one of
  // the five colours, in the order they started; the rest are one grey band together.
  static ofSession(parts: readonly SessionPart[], tones: BandTones): Band[] {
    const agents = parts.filter((part) => SessionParts.isAgent(part) && part.peak.memory > 0);
    const [working, ended] = [agents.filter((part) => SessionParts.takesSomething(part)), agents.filter((part) => !SessionParts.takesSomething(part))];
    tones.handOut(
      working.map((part) => part.key),
      ended.map((part) => part.key),
    );
    const named = (part: SessionPart): Band => {
      const doing = SessionParts.doing(part);
      return { key: part.key, name: part.name, detail: doing.words, command: doing.command, history: part.history, tone: tones.toneOf(part.key), opens: true };
    };
    const shared = parts.filter((part) => !SessionParts.isAgent(part)).map(named);
    const coloured = agents.filter((part) => tones.toneOf(part.key) !== 'rest').map(named);
    const others = agents.filter((part) => tones.toneOf(part.key) === 'rest');
    if (others.length === 0) return [...shared, ...coloured];
    const rest: Band = {
      key: 'others',
      name: LoadWords.counted(others.length, 'more agent'),
      detail: 'All five colours are taken',
      history: SessionBands.together(others.map((part) => part.history)),
      tone: 'rest',
      opens: false,
    };
    return [...shared, ...coloured, rest];
  }

  // A part's (part): each program its processes run, a colour each, over all the commands it
  // ran, with how many of it run now, and one grey band at the bottom for the processes that
  // only help the rest (see ProcessGroups). The first to come is on top, so its row is too.
  static ofPart(part: SessionPart): Band[] {
    const processes = part.programs.toReversed().flatMap((program) => program.processes);
    const helping = processes.filter((process) => ProcessGroups.helps(process));
    const alike = Map.groupBy(
      processes.filter((process) => !helping.includes(process)),
      (process: SessionProcess) => `${process.name} ${process.detail}`,
    );
    const working = [...alike].map(([key, members], place): Band => {
      const now = SessionBands.runningOf(members);
      return {
        key,
        name: now > 1 ? `${members[0].name} × ${now}` : members[0].name,
        detail: members[0].detail,
        history: SessionBands.together(members.map((process) => process.history)),
        tone: BandTones.ORDER[place] ?? 'rest',
        opens: false,
      };
    });
    if (helping.length === 0) return working.toReversed();
    const helpers: Band = {
      key: 'helping',
      name: LoadWords.counted(SessionBands.runningOf(helping), 'helper process'),
      detail: 'Shells, consoles and npx',
      history: SessionBands.together(helping.map((process) => process.history)),
      tone: 'rest',
      opens: false,
    };
    return [helpers, ...working.toReversed()];
  }

  // How many of processes run now.
  private static runningOf(processes: readonly SessionProcess[]) {
    return processes.filter((process) => Loads.at(process.history).memory > 0).length;
  }

  // What several took between them, reading by reading.
  private static together(histories: readonly (readonly Load[])[]): Load[] {
    const readings = Math.max(0, ...histories.map((history) => history.length));
    return Array.from({ length: readings }, (_, index) => Loads.sum(histories.map((history) => Loads.at(history, readings - 1 - index))));
  }
}
