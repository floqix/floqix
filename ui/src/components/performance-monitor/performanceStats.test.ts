// Tests for the figures the Performance page works out (performanceStats.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ChannelTraffic } from '../../lib/bridge.ts';
import { PerformanceStats } from './performanceStats.ts';

function key(ms: number, waiting = 0, handling = 0) {
  return { kind: 'key' as const, ms, waiting, handling, drawing: ms - waiting - handling };
}

test('keys too quick to be measured count as under 50 ms', () => {
  const summary = PerformanceStats.keySummary(100, [key(16), key(60), key(150), key(240)]);
  assert.deepEqual(summary.counts, [97, 1, 1, 1]);
  assert.equal(summary.keys, 100);
  assert.equal(summary.slowest, 240);
});

test('the middle key is under 16 ms when most keys were too quick to be measured', () => {
  const summary = PerformanceStats.keySummary(100, [key(20), key(30), key(300)]);
  assert.equal(summary.median, null);
  // The slowest 5% start at the fifth key from the top, which wasn't measured.
  assert.equal(summary.p95, null);
  const slow = PerformanceStats.keySummary(4, [key(20), key(30), key(300), key(40)]);
  assert.equal(slow.median, 30);
  assert.equal(slow.p95, 300);
});

test('clicks are left out of the keys, and keys never number fewer than those measured', () => {
  const summary = PerformanceStats.keySummary(0, [key(70), { ...key(500), kind: 'click' }]);
  assert.equal(summary.keys, 1);
  assert.deepEqual(summary.counts, [0, 1, 0, 0]);
});

test('the parts of a slow key are averaged', () => {
  const times = PerformanceStats.averageTimes([key(100, 60, 20), key(50, 10, 30)]);
  assert.equal(times.count, 2);
  assert.equal(times.ms, 75);
  assert.equal(times.waiting, 35);
  assert.equal(times.handling, 25);
  assert.equal(times.drawing, 15);
  assert.equal(PerformanceStats.averageTimes([]).ms, 0);
});

function script(invoker: string, fn: string, file: string, ms: number, forcedLayout = 0) {
  return { invoker, fn, file, source: `${fn} in ${file}`, ms, forcedLayout };
}

const frames = [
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

test("slow frames' share of the time is their time over all of it", () => {
  const summary = PerformanceStats.frameSummary(frames, 0, 3_600);
  assert.equal(summary.count, 2);
  assert.equal(summary.ms, 180);
  assert.equal(summary.longest, 120);
  assert.equal(summary.share, 5);
});

test('code in slow frames is summed by function, the longest first, each frame counted once', () => {
  const scripts = PerformanceStats.topScripts(frames);
  assert.deepEqual(
    scripts.map(({ source, invoker, ms, frames: count }) => ({ source, invoker, ms, count })),
    [
      { source: 'dispatchEvent in react-dom.js', invoker: 'DIV#root.onkeydown', ms: 130, count: 2 },
      { source: 'save in sessionStore.ts', invoker: 'TimerHandler:setTimeout', ms: 20, count: 1 },
    ],
  );
  assert.equal(scripts[0].forcedLayout, 5);
});

test('only the frames that overlap a key count for it', () => {
  assert.deepEqual(
    PerformanceStats.scriptsBetween(frames, 2_000, 3_010).map((script) => script.ms),
    [40],
  );
  assert.deepEqual(PerformanceStats.scriptsBetween(frames, 1_130, 2_000), []);
});

test('renders are summed by part between two times, the longest first', () => {
  const renders = [
    { id: 'text-box:1', at: 10, ms: 2 },
    { id: 'conversation:1', at: 11, ms: 30 },
    { id: 'text-box:1', at: 20, ms: 3 },
    { id: 'sidebar', at: 50, ms: 9 },
  ];
  assert.deepEqual(PerformanceStats.rendersBetween(renders, 10, 20), [
    { id: 'conversation:1', count: 1, ms: 30 },
    { id: 'text-box:1', count: 2, ms: 5 },
  ]);
});

test("channels' messages are counted from the start, and their rate from the reading before", () => {
  const traffic = (count: number, busyMs: number, answerMs = busyMs): ChannelTraffic[] => [
    { channel: 'sessions:save-chat', direction: 'request', count, busyMs, answerMs },
  ];
  const rows = PerformanceStats.channelRows(traffic(10, 5, 50), traffic(20, 10, 80), traffic(30, 25, 110), 2);
  assert.deepEqual(rows, [
    { channel: 'sessions:save-chat', direction: 'request', perSecond: 5, count: 20, busyMs: 1, answerMs: 3 },
  ]);
  assert.deepEqual(PerformanceStats.channelRows(traffic(30, 25), traffic(30, 25), traffic(30, 25), 2), []);
});

test("a process is named for what it does in the app", () => {
  const process = { pid: 7, type: 'Tab', name: '', cpu: 0, memory: 0 };
  assert.equal(PerformanceStats.processName({ ...process, type: 'Browser' }, 7), 'Main process');
  assert.equal(PerformanceStats.processName(process, 7), 'Page');
  assert.equal(PerformanceStats.processName(process, 8), 'Another page');
  assert.equal(PerformanceStats.processName({ ...process, type: 'Utility', name: 'Network Service' }, 8), 'Network Service');
});

test('the page is drawn in software when the GPU composites or rasterizes nothing', () => {
  const gpu = { gpu_compositing: 'enabled', rasterization: 'enabled', webgl: 'enabled' };
  assert.equal(PerformanceStats.softwareDrawing(gpu, true), null);
  assert.deepEqual(PerformanceStats.softwareDrawing({ ...gpu, gpu_compositing: 'disabled_software' }, true), ['gpu_compositing']);
  assert.deepEqual(PerformanceStats.softwareDrawing(gpu, false), ['hardware acceleration']);
});

test('figures are written briefly', () => {
  assert.equal(PerformanceStats.formatMs(0.4), '<1 ms');
  assert.equal(PerformanceStats.formatMs(16.4), '16 ms');
  assert.equal(PerformanceStats.formatMs(1_250), '1.3 s');
  assert.equal(PerformanceStats.formatBytes(512 * 1_024), '512 KB');
  assert.equal(PerformanceStats.formatBytes(120 * 1_024 ** 2), '120 MB');
  assert.equal(PerformanceStats.formatBytes(1.5 * 1_024 ** 3), '1.5 GB');
  assert.equal(PerformanceStats.formatBytes(16 * 1_024 ** 3), '16 GB');
  assert.equal(PerformanceStats.formatPercent(0.3), '<1%');
  assert.equal(PerformanceStats.formatPercent(12.4), '12%');
});
