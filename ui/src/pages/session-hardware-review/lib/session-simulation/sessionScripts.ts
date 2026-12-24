import type { PartScript } from './interfaces/PartScript';
import type { ProcessScript } from './interfaces/ProcessScript';
import type { ProgramScript } from './interfaces/ProgramScript';

// Which simulated session a demo shows: one where Claude waits for you, one with a few
// agents at work, or one with many.
export type SessionName = 'quiet' | 'busy' | 'many';

// The three simulated sessions, a part at a time (see PartScript), each opening 10 minutes
// in. The figures follow what real sessions take on Windows: claude with its search server
// about 300 MB and next to no CPU, an MCP server under 100 MB, and nearly all of the rest
// in the commands that agents run.
export class SessionScripts {
  // What every session has: claude itself, with the search server it starts, and two MCP
  // servers.
  private static readonly CLAUDE: PartScript = {
    key: 'claude',
    kind: 'claude',
    name: 'Claude Code',
    detail: 'Runs every agent',
    startsAt: 0,
    steps: [],
    keeps: [
      {
        from: 0,
        program: {
          name: 'Claude Code',
          line: 'claude',
          rhythm: 'steady',
          processes: [
            { name: 'claude', detail: 'this session', cores: 0.16, megabytes: 198 },
            { name: 'claude', detail: 'search server', cores: 0.01, megabytes: 104 },
          ],
        },
      },
    ],
  };

  private static readonly SERVERS: PartScript = {
    key: 'servers',
    kind: 'servers',
    name: 'MCP servers',
    detail: 'Shared by every agent',
    startsAt: 0,
    steps: [],
    keeps: [
      { from: 0, program: { name: 'playwright', line: 'npx @playwright/mcp', rhythm: 'steady', processes: [{ name: 'node', detail: 'playwright', cores: 0.01, megabytes: 96 }] } },
      { from: 0, program: { name: 'github', line: 'github-mcp-server stdio', rhythm: 'steady', processes: [{ name: 'github-mcp-server', detail: 'github', cores: 0, megabytes: 28 }] } },
    ],
  };

  // What every command brings with it on Windows besides the program it names: the shell it
  // runs in, twice, and the shell's console.
  private static readonly SHELL: ProcessScript[] = [
    { name: 'bash', detail: 'shell', cores: 0, megabytes: 9, count: 2 },
    { name: 'conhost', detail: 'console', cores: 0, megabytes: 7 },
  ];

  private static readonly DEV_SERVER: ProgramScript = {
    name: 'Start the dev server',
    line: 'npm run dev',
    rhythm: 'spikes',
    processes: [
      { name: 'node', detail: 'vite', cores: 0.55, megabytes: 286 },
      { name: 'esbuild', detail: 'bundles for vite', cores: 0.35, megabytes: 42 },
      { name: 'npm', detail: 'run dev', cores: 0, megabytes: 48 },
      ...SessionScripts.SHELL,
    ],
  };

  private static readonly WHOLE_SUITE: ProgramScript = {
    name: 'Run every test',
    line: 'npx vitest run',
    rhythm: 'full',
    processes: [
      { name: 'node', detail: 'test worker', cores: 0.84, megabytes: 306, count: 6 },
      { name: 'node', detail: 'vitest', cores: 0.35, megabytes: 240 },
      { name: 'npx', detail: 'vitest', cores: 0, megabytes: 46 },
      ...SessionScripts.SHELL,
    ],
  };

  private static readonly UPLOAD_TESTS: ProgramScript = {
    name: 'Run the upload tests',
    line: 'npx vitest run src/upload',
    rhythm: 'full',
    processes: [
      { name: 'node', detail: 'test worker', cores: 0.8, megabytes: 290, count: 2 },
      { name: 'node', detail: 'vitest', cores: 0.3, megabytes: 214 },
      { name: 'npx', detail: 'vitest', cores: 0, megabytes: 46 },
      ...SessionScripts.SHELL,
    ],
  };

  private static readonly TYPE_CHECK: ProgramScript = {
    name: 'Check the types',
    line: 'npx tsc --noEmit',
    rhythm: 'full',
    processes: [
      { name: 'node', detail: 'tsc', cores: 1.3, megabytes: 930 },
      { name: 'npx', detail: 'tsc', cores: 0, megabytes: 44 },
      ...SessionScripts.SHELL,
    ],
  };

  private static readonly SCREENSHOTS: ProgramScript = {
    name: 'Take the screenshots',
    line: 'npx playwright test upload.visual.ts',
    rhythm: 'full',
    processes: [
      { name: 'headless_shell', detail: 'page', cores: 0.5, megabytes: 150, count: 3 },
      { name: 'node', detail: 'playwright', cores: 0.4, megabytes: 178 },
      { name: 'npx', detail: 'playwright', cores: 0, megabytes: 45 },
      ...SessionScripts.SHELL,
    ],
  };

  private static readonly LEFT_BROWSER: ProgramScript = {
    name: 'Open the upload page in a browser',
    line: 'node scripts/open-page.js --headless',
    rhythm: 'steady',
    processes: [
      { name: 'headless_shell', detail: 'page', cores: 0.09, megabytes: 214 },
      { name: 'headless_shell', detail: 'browser', cores: 0.05, megabytes: 168 },
      { name: 'headless_shell', detail: 'GPU', cores: 0.06, megabytes: 126 },
      { name: 'node', detail: 'open-page.js', cores: 0.01, megabytes: 61 },
      ...SessionScripts.SHELL,
    ],
  };

  // Claude waits for you: nothing runs but claude and its servers, though it ran the
  // tests a few minutes ago.
  private static readonly QUIET: PartScript[] = [
    SessionScripts.CLAUDE,
    {
      key: 'main',
      kind: 'main',
      name: 'Main agent',
      detail: 'the one you talk to',
      startsAt: 0,
      steps: [
        { seconds: 268, short: 11 },
        { seconds: 74, program: SessionScripts.WHOLE_SUITE },
        { seconds: 40, short: 3 },
        { seconds: 14, program: SessionScripts.TYPE_CHECK },
        { seconds: 100_000, short: 2 },
      ],
      keeps: [],
      waits: true,
    },
    SessionScripts.SERVERS,
  ];

  // Three subagents at work and two done, one of which left a browser running, with a dev
  // server the main agent started.
  private static readonly BUSY: PartScript[] = [
    SessionScripts.CLAUDE,
    {
      key: 'main',
      kind: 'main',
      name: 'Main agent',
      detail: 'the one you talk to',
      startsAt: 0,
      steps: [{ seconds: 46, short: 3 }],
      keeps: [{ from: 38, program: SessionScripts.DEV_SERVER }],
    },
    {
      key: 'find',
      kind: 'subagent',
      name: 'Find where uploads start',
      detail: 'Explore',
      startsAt: 22,
      endsAt: 196,
      steps: [{ seconds: 40, short: 7 }],
      keeps: [],
    },
    {
      key: 'screenshots',
      kind: 'subagent',
      name: 'Take screenshots of the upload page',
      detail: 'general-purpose',
      startsAt: 62,
      endsAt: 352,
      steps: [{ seconds: 34, short: 4 }, { seconds: 48, program: SessionScripts.SCREENSHOTS }, { seconds: 26, short: 2 }],
      keeps: [{ from: 92, program: SessionScripts.LEFT_BROWSER }],
    },
    {
      key: 'suite',
      kind: 'subagent',
      name: 'Run the whole test suite',
      detail: 'general-purpose',
      startsAt: 286,
      steps: [
        { seconds: 18, short: 3 },
        { seconds: 118, program: SessionScripts.WHOLE_SUITE },
        { seconds: 24, short: 5 },
        { seconds: 34, program: SessionScripts.UPLOAD_TESTS },
        { seconds: 16, short: 4 },
      ],
      keeps: [],
    },
    {
      key: 'types',
      kind: 'subagent',
      name: 'Fix the type errors',
      detail: 'general-purpose',
      startsAt: 364,
      steps: [{ seconds: 28, short: 2 }, { seconds: 22, program: SessionScripts.TYPE_CHECK }],
      keeps: [],
    },
    {
      key: 'read',
      kind: 'subagent',
      name: 'Read how uploads retry',
      detail: 'Explore',
      startsAt: 470,
      steps: [{ seconds: 30, short: 6 }],
      keeps: [],
    },
    SessionScripts.SERVERS,
  ];

  // The packages that the session with many agents moves, one agent each.
  private static readonly PACKAGES = ['auth', 'billing', 'search', 'uploads', 'invoices', 'sessions', 'webhooks', 'exports', 'reports', 'teams', 'themes', 'emails', 'limits', 'audit'];

  // Fourteen subagents, each moving a package and running its tests, five of them done.
  private static readonly MANY: PartScript[] = [
    SessionScripts.CLAUDE,
    { key: 'main', kind: 'main', name: 'Main agent', detail: 'the one you talk to', startsAt: 0, steps: [{ seconds: 60, short: 2 }], keeps: [] },
    ...SessionScripts.PACKAGES.map((name, index): PartScript => ({
      key: name,
      kind: 'subagent',
      name: `Move the ${name} package`,
      detail: 'general-purpose',
      startsAt: 40 + index * 26,
      endsAt: index < 5 ? 330 + index * 48 : undefined,
      steps: [
        { seconds: 20 + ((index * 7) % 16), short: 3 + (index % 3) },
        { seconds: 30 + ((index * 11) % 22), program: SessionScripts.packageTests(name, 0.35 + ((index * 5) % 7) * 0.09, 190 + ((index * 53) % 150)) },
      ],
      keeps: [],
    })),
    SessionScripts.SERVERS,
  ];

  static of(name: SessionName) {
    return { quiet: SessionScripts.QUIET, busy: SessionScripts.BUSY, many: SessionScripts.MANY }[name];
  }

  // The tests of one package (name), whose two workers keep so many cores busy each
  // (cores) and hold so much memory, in megabytes.
  private static packageTests(name: string, cores: number, megabytes: number): ProgramScript {
    return {
      name: `Test the ${name} package`,
      line: `npm test -w packages/${name}`,
      rhythm: 'full',
      processes: [
        { name: 'node', detail: 'test worker', cores, megabytes, count: 2 },
        { name: 'node', detail: 'vitest', cores: cores / 4, megabytes: 120 },
        { name: 'npm', detail: 'test', cores: 0, megabytes: 47 },
        ...SessionScripts.SHELL,
      ],
    };
  }
}
