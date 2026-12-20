import { useEffect, useState } from 'react';
import type { DemoAgent } from './interfaces/DemoAgent';
import type { DemoCommand } from './interfaces/DemoCommand';
import type { DemoRun } from './interfaces/DemoRun';
import type { ScriptedCommand } from './interfaces/ScriptedCommand';

// What a command in the background is doing: running, finished (exited 0), failed
// (exited with another code) or stopped, as claude's task_notification says how it
// ended.
export type CommandState = 'running' | 'finished' | 'failed' | 'stopped';

// The script every demo plays, the same for each, so the options can be compared on the
// same work: Claude has started the dev server and the test suite in the background, and
// a subagent checking the recipe API, which runs a lint of its own. The dev server runs
// until it's stopped, the tests fail after about 14 seconds, the lint passes, and the
// subagent finishes after about 24. Nothing runs: each line only comes at its time.
export class BackgroundDemo {
  // How often the demos' clock moves on, in ms.
  private static readonly TICK_MS = 250;

  // The subagent in the background, and when it finishes.
  private static readonly AGENT = { name: 'Check the recipe API', endAt: 24_000 };

  static readonly SCRIPT: ScriptedCommand[] = [
    {
      id: 'dev',
      description: 'Start the dev server',
      command: 'npm run dev',
      startAt: 0,
      output: BackgroundDemo.lines([
        [300, '> pantry@0.4.0 dev'],
        [450, '> vite'],
        [1500, ''],
        [1600, '  VITE v7.1.4  ready in 812 ms'],
        [1700, ''],
        [1800, '  ➜  Local:   http://localhost:5173/'],
        [1900, '  ➜  Network: use --host to expose'],
        [9000, '10:42:18 [vite] (client) page reload src/routes/recipes.tsx'],
        [16_500, '10:42:26 [vite] (client) hmr update /src/components/RecipeCard.tsx'],
        [27_000, '10:42:36 [vite] (client) hmr update /src/components/RecipeCard.tsx (x2)'],
        [41_000, '10:42:50 [vite] (client) page reload src/lib/scale.ts'],
      ]),
    },
    {
      id: 'test',
      description: 'Run the test suite',
      command: 'npm test',
      startAt: 600,
      endAt: 14_400,
      exitCode: 1,
      output: BackgroundDemo.lines([
        [900, '> pantry@0.4.0 test'],
        [1050, '> vitest run'],
        [2000, ''],
        [2100, ' RUN  v3.2.4 /work/pantry'],
        [2200, ''],
        [4600, ' ✓ src/lib/units.test.ts (12 tests) 41ms'],
        [6000, ' ✓ src/lib/scale.test.ts (9 tests) 22ms'],
        [8300, ' ✓ src/api/recipes.test.ts (14 tests) 188ms'],
        [10_800, ' ✓ src/components/RecipeCard.test.tsx (2 tests) 97ms'],
        [13_200, ' ❯ src/routes/recipes.test.tsx (6 tests | 2 failed) 312ms'],
        [13_300, '   × lists recipes by most recent'],
        [13_400, '   × keeps the filter after a reload'],
        [14_000, ''],
        [14_100, ' Test Files  1 failed | 4 passed (5)'],
        [14_200, '      Tests  2 failed | 41 passed (43)'],
        [14_300, '   Duration  12.41s'],
      ]),
    },
    {
      id: 'lint',
      description: 'Lint the API routes',
      command: 'npm run lint:api',
      startedBy: BackgroundDemo.AGENT.name,
      startAt: 5000,
      endAt: 9800,
      exitCode: 0,
      output: BackgroundDemo.lines([
        [5300, '> pantry@0.4.0 lint:api'],
        [5450, '> eslint src/api'],
      ]),
    },
  ];

  // The demo as it is now, playing the script from when the demo came, or from its last
  // Start over: the clock moves on every TICK_MS, and a command you stop ends then.
  static useBackgroundDemo(): DemoRun {
    const [startedAt, setStartedAt] = useState(() => Date.now());
    const [now, setNow] = useState(() => Date.now());
    const [stopped, setStopped] = useState<ReadonlyMap<string, number>>(new Map());

    useEffect(() => {
      const timer = setInterval(() => setNow(Date.now()), BackgroundDemo.TICK_MS);
      return () => clearInterval(timer);
    }, []);

    const at = Math.max(0, now - startedAt);
    const commands = BackgroundDemo.SCRIPT.filter((each) => each.startAt <= at).map((each) =>
      BackgroundDemo.shown(each, at, stopped.get(each.id)),
    );
    const agent: DemoAgent = {
      name: BackgroundDemo.AGENT.name,
      working: at < BackgroundDemo.AGENT.endAt,
      workedMs: Math.min(at, BackgroundDemo.AGENT.endAt),
    };

    function stop(id: string) {
      setStopped((map) => (map.has(id) ? map : new Map(map).set(id, Date.now() - startedAt)));
    }

    function startOver() {
      const time = Date.now();
      setStartedAt(time);
      setNow(time);
      setStopped(new Map());
    }

    return { startedAt, at, commands, agent, stop, startOver };
  }

  // How many of commands are running.
  static running(commands: DemoCommand[]) {
    return commands.filter((each) => each.state === 'running').length;
  }

  // A command's state in words: "Running", "Exited 0", "Exited 1" or "Stopped".
  static stateText(command: DemoCommand) {
    if (command.state === 'running') return 'Running';
    if (command.state === 'stopped') return 'Stopped';
    return `Exited ${command.exitCode ?? 0}`;
  }

  // When a command ended, in ms from the start of the script, or none while it runs.
  static endedAt(command: DemoCommand) {
    if (command.state === 'running') return undefined;
    const scripted = BackgroundDemo.SCRIPT.find((each) => each.id === command.id);
    return scripted ? scripted.startAt + command.ranMs : undefined;
  }

  // The last line a command printed that isn't blank, or none.
  static lastLine(command: DemoCommand) {
    return command.lines.findLast((line) => line.trim() !== '')?.trim();
  }

  // A scripted command (command) as it is at (ms from the start of the script), given
  // when you stopped it, if you did (stoppedAt).
  private static shown(command: ScriptedCommand, at: number, stoppedAt: number | undefined): DemoCommand {
    const exitedAt = command.endAt !== undefined && command.endAt <= at ? command.endAt : undefined;
    const stoppedFirst = stoppedAt !== undefined && (exitedAt === undefined || stoppedAt < exitedAt);
    const endedAt = stoppedFirst ? stoppedAt : exitedAt;
    let state: CommandState = 'running';
    if (stoppedFirst) state = 'stopped';
    else if (exitedAt !== undefined) state = command.exitCode ? 'failed' : 'finished';
    const until = endedAt ?? at;
    return {
      id: command.id,
      description: command.description,
      command: command.command,
      startedBy: command.startedBy,
      state,
      exitCode: state === 'finished' || state === 'failed' ? command.exitCode : undefined,
      ranMs: until - command.startAt,
      lines: command.output.filter((line) => line.at <= until).map((line) => line.text),
    };
  }

  // A command's output, written as [ms, text] pairs.
  private static lines(pairs: [number, string][]) {
    return pairs.map(([at, text]) => ({ at, text }));
  }
}
