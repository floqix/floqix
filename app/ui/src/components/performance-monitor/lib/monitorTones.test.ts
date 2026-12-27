// Tests for how the Performance page rates its figures and its tabs (monitorTones.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { PageMeasures } from '../../../lib/interfaces/PageMeasures.ts';
import type { PageNow } from '../../../lib/interfaces/PageNow.ts';
import type { PerformanceReading } from '../../../lib/interfaces/PerformanceReading.ts';
import { MonitorTones } from './monitorTones.ts';

// What the page measured since it loaded: keys pressed in all, of which those measured
// took the times given (ms), and frames over 50ms of the times given, 10 s in all.
function measures(keys: number, keyTimes: number[], frameTimes: number[] = []): PageMeasures {
  return {
    since: 0,
    sinceDate: 0,
    keys,
    clicks: 0,
    interactions: keyTimes.map((ms, index) => ({ id: index, at: index * 100, kind: 'key', ms, inputDelay: 0, processingDuration: ms, presentationDelay: 0 })),
    frames: frameTimes.map((ms, index) => ({ at: index * 1_000, ms, blocking: ms - 50, drawing: 0, scripts: [] })),
    renders: [],
    renderTotals: new Map(),
    interactionsMeasured: true,
    framesMeasured: true,
    trafficStart: [],
  };
}

// A reading of the main process: running from the dev server or not (devServer), with
// DevTools open or not (devTools), its page drawn on the GPU unless it's in software
// (software), and its event loop running late by p99 ms.
function reading({ devServer = false, devTools = false, software = false, p99 = 2 } = {}): PerformanceReading {
  return {
    at: 0,
    processes: [],
    claude: [],
    page: 1,
    main: { delay: { mean: 1, p99, max: p99 }, heapUsed: 0, heapTotal: 0, rss: 0 },
    traffic: [],
    system: { cpu: 0, cores: 8, model: '', memory: 0, freeMemory: 0 },
    setup: {
      versions: { electron: '', chrome: '', node: '' },
      devServer,
      hidden: false,
      devTools,
      hardwareAcceleration: true,
      gpu: software ? { gpu_compositing: 'disabled_software', rasterization: 'disabled_software' } : { gpu_compositing: 'enabled', rasterization: 'enabled' },
      zoom: 1,
      switches: [],
      uptime: 0,
    },
  };
}

// The page, with a thousand DOM elements.
const PAGE: PageNow = { elements: 1_000, animations: 0, heapUsed: undefined, heapTotal: undefined };

test("a key's time is fine under 50 ms, worth a look under 100 ms, and bad from there", () => {
  // Given
  const times = [undefined, 49, 50, 99, 100];

  // When
  const tones = times.map(MonitorTones.keyTime);

  // Then
  assert.deepEqual(tones, [MonitorTones.NORMAL, MonitorTones.NORMAL, MonitorTones.WARN, MonitorTones.WARN, MonitorTones.BAD]);
});

test("long animation frames' share of the time is worth a look from 10% and bad from 25%", () => {
  // Given
  const shares = [9, 10, 24, 25];

  // When
  const tones = shares.map(MonitorTones.longFrameShare);

  // Then
  assert.deepEqual(tones, [MonitorTones.NORMAL, MonitorTones.WARN, MonitorTones.WARN, MonitorTones.BAD]);
});

test("the main process's delay is worth a look from 16 ms and bad from 50 ms", () => {
  // Given
  const delays = [15, 16, 49, 50];

  // When
  const tones = delays.map(MonitorTones.eventLoopDelay);

  // Then
  assert.deepEqual(tones, [MonitorTones.NORMAL, MonitorTones.WARN, MonitorTones.WARN, MonitorTones.BAD]);
});

test('the worst of some tones is the worst of them, or normal when there are none', () => {
  // Given
  const lists: Parameters<typeof MonitorTones.worst>[0][] = [[MonitorTones.NORMAL, MonitorTones.BAD, MonitorTones.WARN], [MonitorTones.WARN, MonitorTones.NORMAL], []];

  // When
  const worst = lists.map(MonitorTones.worst);

  // Then
  assert.deepEqual(worst, [MonitorTones.BAD, MonitorTones.WARN, MonitorTones.NORMAL]);
});

test("the Responsiveness tab reads as its keys' 95th percentile, when the frames are fine", () => {
  // Given
  // 10 keys, the slowest of which took 120 ms, and frames over 50 ms for 1% of the time.
  const measured = measures(10, [20, 120], [100]);

  // When
  const tone = MonitorTones.responsiveness(measured, 10_000);

  // Then
  assert.equal(tone, MonitorTones.BAD);
});

test('the Responsiveness tab reads as its long animation frames, when the keys are fine', () => {
  // Given
  // Keys too quick to measure, and frames over 50 ms for 12% of the time.
  const measured = measures(10, [], [600, 600]);

  // When
  const tone = MonitorTones.responsiveness(measured, 10_000);

  // Then
  assert.equal(tone, MonitorTones.WARN);
});

test('the Processes tab reads as the main process, and as fine before its first reading', () => {
  // Given
  const readings = [undefined, reading({ p99: 20 }), reading({ p99: 60 })];

  // When
  const tones = readings.map(MonitorTones.processes);

  // Then
  assert.deepEqual(tones, [MonitorTones.NORMAL, MonitorTones.WARN, MonitorTones.BAD]);
});

test("the Setup tab reads as the worst of how the app runs and the page's size", () => {
  // Given
  // The built app as it should run, from the dev server, with DevTools open, from
  // the dev server and drawn in software, and before the first reading, on a large page.
  const cases: [PageNow, PerformanceReading?][] = [
    [PAGE, reading()],
    [PAGE, reading({ devServer: true })],
    [PAGE, reading({ devTools: true })],
    [PAGE, reading({ devServer: true, software: true })],
    [{ ...PAGE, elements: 60_000 }],
  ];

  // When
  const tones = cases.map(([page, latest]) => MonitorTones.setup(page, latest));

  // Then
  assert.deepEqual(tones, [MonitorTones.NORMAL, MonitorTones.WARN, MonitorTones.WARN, MonitorTones.BAD, MonitorTones.WARN]);
});
