// Tests for the figures the Performance page works out (performanceStats.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ChannelTraffic, ClaudeProcessReading, PerformanceReading, ProcessReading } from '../../../../lib/bridge.ts';
import type { TimedInteraction } from './interfaces/TimedInteraction.ts';
import { PerformanceStats } from './performanceStats.ts';

function key(ms: number, inputDelay = 0, processingDuration = 0) {
  return { kind: 'key' as const, ms, inputDelay, processingDuration, presentationDelay: ms - inputDelay - processingDuration };
}

function script(invoker: string, fn: string, file: string, ms: number, forcedLayout = 0) {
  return { invoker, fn, file, source: `${fn} in ${file}`, ms, forcedLayout };
}

function longFrames() {
  return [
    {
      at: 1_000,
      ms: 120,
      scripts: [
        script('DIV#root.onkeydown', 'dispatchEvent', 'react-dom.js', 90, 5),
        script('TimerHandler:setTimeout', 'save', 'sessionStore.ts', 20),
      ],
    },
    {
      at: 3_000,
      ms: 60,
      scripts: [
        script('DIV#root.onkeydown', 'dispatchEvent', 'react-dom.js', 30),
        script('Window.requestAnimationFrame', 'dispatchEvent', 'react-dom.js', 10),
      ],
    },
  ];
}

// One channel's traffic in a reading: its messages in all, and the main process's time
// on them, busy and until answered, in ms.
function traffic(count: number, busyMs: number, answerMs = busyMs): ChannelTraffic[] {
  return [{ channel: 'sessions:save-chat', direction: 'request', count, busyMs, answerMs }];
}

// A reading of the app's own processes (processes) and the claude processes it started
// (claude), where the page's process has the ID 7.
function reading(processes: ProcessReading[], claude: ClaudeProcessReading[] | null): PerformanceReading {
  return {
    at: 0,
    processes,
    claude,
    page: 7,
    main: { delay: null, heapUsed: 0, heapTotal: 0, rss: 0 },
    traffic: [],
    system: { cpu: null, cores: 12, model: '', memory: 0, freeMemory: 0 },
    setup: {
      versions: { electron: '', chrome: '', node: '' },
      devServer: false,
      hidden: false,
      devTools: false,
      hardwareAcceleration: true,
      gpu: {},
      zoom: 1,
      switches: [],
      uptime: 0,
    },
  };
}

test('keys too quick to be measured count as under 50 ms', () => {
  // Given
  const slow = [key(16), key(60), key(150), key(240)];

  // When
  const summary = PerformanceStats.keySummary(100, slow);

  // Then
  const expected = { keys: 100, counts: [97, 1, 1, 1], slowest: 240, median: null, p95: null };
  assert.deepEqual(summary, expected);
});

test('the middle key is under 16 ms when most keys were too quick to be measured', () => {
  // Given
  const slow = [key(20), key(30), key(300)];

  // When
  const summary = PerformanceStats.keySummary(100, slow);

  // Then
  // The slowest 5% start at the fifth key from the top, which wasn't measured.
  const expected = { keys: 100, counts: [99, 0, 0, 1], slowest: 300, median: null, p95: null };
  assert.deepEqual(summary, expected);
});

test('the middle key and the slowest 5% are measured ones when every key was measured', () => {
  // Given
  const slow = [key(20), key(30), key(300), key(40)];

  // When
  const summary = PerformanceStats.keySummary(4, slow);

  // Then
  const expected = { keys: 4, counts: [3, 0, 0, 1], slowest: 300, median: 30, p95: 300 };
  assert.deepEqual(summary, expected);
});

test('clicks are left out of the keys, and keys never number fewer than those measured', () => {
  // Given
  const slow = [key(70), { ...key(500), kind: 'click' as const }];

  // When
  const summary = PerformanceStats.keySummary(0, slow);

  // Then
  const expected = { keys: 1, counts: [0, 1, 0, 0], slowest: 70, median: 70, p95: 70 };
  assert.deepEqual(summary, expected);
});

test('the parts of a slow key are averaged', () => {
  // Given
  const slow = [key(100, 60, 20), key(50, 10, 30)];

  // When
  const times = PerformanceStats.averageTimes(slow);

  // Then
  const expected = { count: 2, ms: 75, inputDelay: 35, processingDuration: 25, presentationDelay: 15 };
  assert.deepEqual(times, expected);
});

test('the parts average to 0 ms when there are no slow keys', () => {
  // Given
  const slow: TimedInteraction[] = [];

  // When
  const times = PerformanceStats.averageTimes(slow);

  // Then
  const expected = { count: 0, ms: 0, inputDelay: 0, processingDuration: 0, presentationDelay: 0 };
  assert.deepEqual(times, expected);
});

test("long animation frames' share of the time is their time over all of it", () => {
  // Given
  const frames = longFrames();

  // When
  const summary = PerformanceStats.frameSummary(frames, 0, 3_600);

  // Then
  const expected = { count: 2, ms: 180, longest: 120, share: 5 };
  assert.deepEqual(summary, expected);
});

test('code in long animation frames is summed by function, the longest first, each frame counted once', () => {
  // Given
  const frames = longFrames();

  // When
  const scripts = PerformanceStats.topScripts(frames);

  // Then
  const expected = [
    {
      source: 'dispatchEvent in react-dom.js',
      fn: 'dispatchEvent',
      file: 'react-dom.js',
      invoker: 'DIV#root.onkeydown',
      ms: 130,
      frames: 2,
      forcedLayout: 5,
    },
    {
      source: 'save in sessionStore.ts',
      fn: 'save',
      file: 'sessionStore.ts',
      invoker: 'TimerHandler:setTimeout',
      ms: 20,
      frames: 1,
      forcedLayout: 0,
    },
  ];
  assert.deepEqual(scripts, expected);
});

test('only the frames that overlap a key count for it', () => {
  // Given
  const frames = longFrames();

  // When
  const between = [PerformanceStats.scriptsBetween(frames, 2_000, 3_010), PerformanceStats.scriptsBetween(frames, 1_130, 2_000)];

  // Then
  assert.deepEqual(
    between.map((scripts) => scripts.map((script) => script.ms)),
    [[40], []],
  );
});

test('renders are summed by part between two times, the longest first', () => {
  // Given
  const renders = [
    { id: 'text-box:1', at: 10, ms: 2 },
    { id: 'conversation:1', at: 11, ms: 30 },
    { id: 'text-box:1', at: 20, ms: 3 },
    { id: 'sidebar', at: 50, ms: 9 },
  ];

  // When
  const parts = PerformanceStats.rendersBetween(renders, 10, 20);

  // Then
  const expected = [
    { id: 'conversation:1', count: 1, ms: 30 },
    { id: 'text-box:1', count: 2, ms: 5 },
  ];
  assert.deepEqual(parts, expected);
});

test("channels' messages are counted from the start, and their rate from the reading before", () => {
  // Given
  const start = traffic(10, 5, 50);
  const previous = traffic(20, 10, 80);
  const latest = traffic(30, 25, 110);

  // When
  const rows = PerformanceStats.channelRows(start, previous, latest, 2);

  // Then
  const expected = [{ channel: 'sessions:save-chat', direction: 'request', perSecond: 5, count: 20, busyMs: 1, answerMs: 3 }];
  assert.deepEqual(rows, expected);
});

test('a channel with no messages since the start is left out', () => {
  // Given
  const start = traffic(30, 25);
  const previous = traffic(30, 25);
  const latest = traffic(30, 25);

  // When
  const rows = PerformanceStats.channelRows(start, previous, latest, 2);

  // Then
  assert.deepEqual(rows, []);
});

test("the app's CPU adds up its own processes' and each claude's it started, each already a share of the whole system", () => {
  // Given
  const processes = [
    { pid: 1, type: 'Browser', name: '', cpu: 4.5, memory: 0 },
    { pid: 2, type: 'GPU', name: '', cpu: 2, memory: 0 },
  ];
  const claude = [{ pid: 3, processes: 4, cpu: 1.5, memory: 0 }];

  // When
  const cpu = PerformanceStats.appCpu(reading(processes, claude));

  // Then
  assert.equal(cpu, 8);
});

test("where the claude processes couldn't be measured, the app's CPU is its own processes'", () => {
  // Given
  const processes = [
    { pid: 1, type: 'Browser', name: '', cpu: 4.5, memory: 0 },
    { pid: 2, type: 'GPU', name: '', cpu: 2, memory: 0 },
  ];

  // When
  const cpu = PerformanceStats.appCpu(reading(processes, null));

  // Then
  assert.equal(cpu, 6.5);
});

test("the table of processes lists the claude processes after the app's own, the one holding the most memory first, with what runs under each", () => {
  // Given
  const processes = [
    { pid: 7, type: 'Tab', name: '', cpu: 1, memory: 30 },
    { pid: 5, type: 'Browser', name: '', cpu: 2, memory: 10 },
  ];
  const claude = [
    { pid: 40, processes: 1, cpu: 0.5, memory: 20 },
    { pid: 41, processes: 2, cpu: 3, memory: 50 },
    { pid: 42, processes: 6, cpu: 0, memory: 40 },
  ];

  // When
  const rows = PerformanceStats.processRows(reading(processes, claude));

  // Then
  const expected = [
    { key: '5', name: 'Main process', detail: 'PID 5', cpu: 2, memory: 10 },
    { key: '7', name: 'Renderer process', detail: 'PID 7', cpu: 1, memory: 30 },
    { key: '41', name: 'claude', detail: 'PID 41, with 1 child process', cpu: 3, memory: 50 },
    { key: '42', name: 'claude', detail: 'PID 42, with 5 child processes', cpu: 0, memory: 40 },
    { key: '40', name: 'claude', detail: 'PID 40', cpu: 0.5, memory: 20 },
  ];
  assert.deepEqual(rows, expected);
});

test('a process is named for what it does in the app', () => {
  // Given
  const process = { pid: 7, type: 'Tab', name: '', cpu: 0, memory: 0 };

  // When
  const names = [
    PerformanceStats.processName({ ...process, type: 'Browser' }, 7),
    PerformanceStats.processName(process, 7),
    PerformanceStats.processName(process, 8),
    PerformanceStats.processName({ ...process, type: 'Utility', name: 'Network Service' }, 8),
  ];

  // Then
  assert.deepEqual(names, ['Main process', 'Renderer process', 'Another renderer process', 'Network Service']);
});

test('processes are listed the main process, the page and the GPU first, then by the memory they hold', () => {
  // Given
  const processes = [
    { pid: 1, type: 'Utility', name: 'Network Service', cpu: 0, memory: 10 },
    { pid: 2, type: 'GPU', name: '', cpu: 0, memory: 5 },
    { pid: 3, type: 'Tab', name: '', cpu: 0, memory: 30 },
    { pid: 4, type: 'Tab', name: '', cpu: 0, memory: 20 },
    { pid: 5, type: 'Browser', name: '', cpu: 0, memory: 1 },
  ];

  // When
  const listed = PerformanceStats.processesInOrder(processes, 4);

  // Then
  assert.deepEqual(listed.map((process) => process.pid), [5, 4, 2, 3, 1]);
});

test('the sidebar and the pages are named for what they are', () => {
  // Given
  const ids = ['sidebar', 'performance', 'skills', 'settings', 'tasks', 'task', 'new-task'];

  // When
  const names = ids.map((id) => PerformanceStats.partName(id, []));

  // Then
  const expected = ['Sidebar', 'This page', 'Skills page', 'Settings page', 'Tasks page', "A task's page", 'New task page'];
  assert.deepEqual(names, expected);
});

test('a part of a chat is named after its tab', () => {
  // Given
  const tabs = [
    { id: 3, title: 'Fix the build', projectId: null },
    { id: 4, title: 'A name far too long to show whole in a table', projectId: null },
  ];

  // When
  const names = ['conversation:3', 'chat:4', 'text-box:9'].map((id) => PerformanceStats.partName(id, tabs));

  // Then
  const expected = ['Fix the build: conversation', 'A name far too long to show who…: whole chat', 'Session 9, deleted: text box'];
  assert.deepEqual(names, expected);
});

test('the page is rendered in software when the GPU composites or rasterizes nothing', () => {
  // Given
  const gpu = { gpu_compositing: 'enabled', rasterization: 'enabled', webgl: 'enabled' };

  // When
  const rendering = [
    PerformanceStats.softwareRendering(gpu, true),
    PerformanceStats.softwareRendering({ ...gpu, gpu_compositing: 'disabled_software' }, true),
    PerformanceStats.softwareRendering(gpu, false),
  ];

  // Then
  assert.deepEqual(rendering, [null, ['gpu_compositing'], ['hardware acceleration']]);
});

test('times are written briefly', () => {
  // Given
  const times = [0.4, 16.4, 1_250];

  // When
  const written = times.map((ms) => PerformanceStats.formatMs(ms));

  // Then
  assert.deepEqual(written, ['<1 ms', '16 ms', '1.3 s']);
});

test('sizes are written briefly', () => {
  // Given
  const sizes = [512 * 1_024, 120 * 1_024 ** 2, 1.5 * 1_024 ** 3, 16 * 1_024 ** 3];

  // When
  const written = sizes.map((bytes) => PerformanceStats.formatBytes(bytes));

  // Then
  assert.deepEqual(written, ['512 KB', '120 MB', '1.5 GB', '16 GB']);
});

test('shares are written briefly', () => {
  // Given
  const shares = [0.3, 12.4];

  // When
  const written = shares.map((percent) => PerformanceStats.formatPercent(percent));

  // Then
  assert.deepEqual(written, ['<1%', '12%']);
});
