import type { ToolLoad } from '@/pages/performance-tab-review/lib/interfaces/ToolLoad';
import type { WorkPhase } from '@/pages/performance-tab-review/lib/interfaces/WorkPhase';
import type { DemoRandom } from './demoRandom';

// A tool step an answer can take in the made-up chat: what the chat's working row says
// (label), the command you'd be asked to allow, if it runs one (command), how long it
// takes, in seconds, from and to (seconds), and what its processes take, from and to:
// their CPU, as a share of the computer, in percent, their memory, in MB, and each
// process's share of both. A step without load runs inside claude, as Read and Edit do.
interface ToolStep {
  label: string;
  command?: string;
  seconds: [number, number];
  load?: { cpu: [number, number]; memory: [number, number]; processes: ToolLoad['processes'] };
}

// The phases each of Claude's answers goes through in the demos' made-up chat (see
// PerformanceSimulation): the model thinking, then a few tool steps, each followed by more
// thinking, sometimes waiting for you to allow a command first, and the answer written
// last. Each phase lasts a whole number of the simulation's 2 s readings.
export class AnswerPlan {
  // Your messages, in the order the chat has them, from the first.
  static readonly PROMPTS = [
    'Find out why the upload test fails on CI',
    'Run it 20 times and see how often it fails',
    'Look at the retry logic in upload.ts',
    'Write a fix for the race, with a test',
    'Run the whole suite',
    'Why is the suite slower now?',
    'Share the fixtures between the tests',
    'Run the build too',
    'Check the other upload tests for the same race',
    'Tidy up the test helpers',
    'Commit it',
    'Open a pull request',
    'Update the README’s testing section',
    'Rename the helper to waitForUpload',
    'Why does the retry test take 9 seconds?',
    'Use fake timers in the retry test',
    'Run the suite once more',
    'Log why a retry gives up',
    'Add a test for a socket that never closes',
    'Check the types',
  ];

  // The answer the demos open on, with Claude starting on it: it thinks, runs the tests,
  // which keeps the computer busy for a while, edits the test, waits for you to allow a
  // push, pushes and writes its answer.
  static readonly OPENING_PROMPT = 'Make the upload test fail fast, then push';
  static readonly OPENING: WorkPhase[] = [
    { kind: 'claude', label: 'Thinking', seconds: 6 },
    {
      kind: 'tool',
      label: 'Running npm test',
      seconds: 24,
      load: {
        cpu: 34,
        memory: 430 * 1024 ** 2,
        processes: [
          { name: 'node', detail: 'npm test', share: 0.14 },
          { name: 'node', detail: 'vitest worker', share: 0.46 },
          { name: 'node', detail: 'vitest worker', share: 0.4 },
        ],
      },
    },
    { kind: 'claude', label: 'Thinking', seconds: 6 },
    { kind: 'tool', label: 'Editing upload.test.ts', seconds: 4 },
    { kind: 'wait', label: 'Waiting for you to allow git push', seconds: 10 },
    {
      kind: 'tool',
      label: 'Running git push',
      seconds: 4,
      load: { cpu: 5, memory: 38 * 1024 ** 2, processes: [{ name: 'git', detail: 'git push', share: 1 }] },
    },
    { kind: 'claude', label: 'Writing the answer', seconds: 10 },
  ];

  // What the chat's working row says while Claude waits for your next message.
  static readonly IDLE_LABEL = 'Waiting for your next message';

  // The tool steps an answer picks from, the tests and the build the ones that keep the
  // computer busy.
  private static readonly TOOL_STEPS: ToolStep[] = [
    {
      label: 'Running npm test',
      command: 'npm test',
      seconds: [14, 40],
      load: {
        cpu: [26, 42],
        memory: [300, 520],
        processes: [
          { name: 'node', detail: 'npm test', share: 0.14 },
          { name: 'node', detail: 'vitest worker', share: 0.46 },
          { name: 'node', detail: 'vitest worker', share: 0.4 },
        ],
      },
    },
    {
      label: 'Running npm run build',
      command: 'npm run build',
      seconds: [10, 28],
      load: {
        cpu: [38, 58],
        memory: [520, 880],
        processes: [
          { name: 'node', detail: 'vite build', share: 0.7 },
          { name: 'esbuild', detail: 'vite build', share: 0.3 },
        ],
      },
    },
    {
      label: 'Searching the code',
      seconds: [2, 4],
      load: { cpu: [5, 12], memory: [24, 48], processes: [{ name: 'rg', detail: 'Grep', share: 1 }] },
    },
    {
      label: 'Running git diff',
      command: 'git diff',
      seconds: [2, 2],
      load: { cpu: [2, 6], memory: [16, 30], processes: [{ name: 'git', detail: 'git diff', share: 1 }] },
    },
    { label: 'Reading upload.ts', seconds: [2, 2] },
    { label: 'Editing upload.test.ts', seconds: [2, 4] },
    { label: 'Editing upload.ts', seconds: [2, 4] },
  ];

  // How likely Claude is to ask before running a command.
  private static readonly ASKS = 0.3;

  // The phases of an answer made up from random: thinking, one to four tool steps, each
  // followed by thinking, and the answer written last.
  static phasesFrom(random: DemoRandom): WorkPhase[] {
    const steps = Array.from({ length: random.wholeBetween(1, 4) }, () => random.pick(AnswerPlan.TOOL_STEPS));
    return [
      AnswerPlan.thinking(random, 'Thinking'),
      ...steps.flatMap((step) => [...AnswerPlan.toolPhases(step, random), AnswerPlan.thinking(random, 'Thinking')]),
      AnswerPlan.thinking(random, 'Writing the answer'),
    ];
  }

  // A phase of the model working, of 4 to 16 s, as the chat's working row says it (label).
  private static thinking(random: DemoRandom, label: string): WorkPhase {
    return { kind: 'claude', label, seconds: AnswerPlan.even(random.between(4, 16)) };
  }

  // The phases of a tool step: waiting for you to allow its command, sometimes, then the
  // step itself, its load picked from its ranges.
  private static toolPhases(step: ToolStep, random: DemoRandom): WorkPhase[] {
    const asked: WorkPhase[] =
      step.command && random.chance(AnswerPlan.ASKS)
        ? [{ kind: 'wait', label: `Waiting for you to allow ${step.command}`, seconds: AnswerPlan.even(random.between(4, 24)) }]
        : [];
    const load = step.load && {
      cpu: random.between(...step.load.cpu),
      memory: random.between(...step.load.memory) * 1024 ** 2,
      processes: step.load.processes,
    };
    return [...asked, { kind: 'tool', label: step.label, seconds: AnswerPlan.even(random.between(...step.seconds)), load }];
  }

  // A length of time in seconds, to the simulation's 2 s readings, at least one.
  private static even(seconds: number) {
    return Math.max(2, Math.round(seconds / 2) * 2);
  }
}
