// Tests for how busy each claude the app started is measured
// (claudeProcessMeasures.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SystemProcess } from '../SystemProcess.main.ts';
import { ClaudeProcessMeasures } from './claudeProcessMeasures.main.ts';

// The system's cores in these tests.
const CORES = 4;

// A process with the ID pid, started by the one with the ID parentPid, that has used
// cpuSeconds of CPU time since it started and holds memory bytes.
function listed(pid: number, parentPid: number, cpuSeconds: number, memory = 0): SystemProcess {
  return { pid, parentPid, key: `${pid}:0`, cpuSeconds, memory };
}

// Measures that have taken a first reading, at 1 s, of claude 10, under the app (1), with
// its console (11) and a shell (12), which has used 1 s of CPU each.
function measuring() {
  const measures = new ClaudeProcessMeasures();
  measures.measure([listed(1, 0, 1), listed(10, 1, 1), listed(11, 10, 1), listed(12, 10, 1)], 1_000, [10], CORES);
  return measures;
}

test("the first reading measures nothing yet, as there's nothing to measure from", () => {
  // Given
  const measures = new ClaudeProcessMeasures();

  // When
  const readings = measures.measure([listed(10, 1, 5)], 1_000, [10], CORES);

  // Then
  assert.equal(readings, undefined);
});

test("a claude is as busy as it and what runs under it were since the last reading, as a share of the whole system, and holds what they hold", () => {
  // Given
  const measures = measuring();

  // When
  const processes = [listed(1, 0, 9), listed(10, 1, 1.5, 100), listed(11, 10, 1.25, 20), listed(12, 10, 1.25, 30)];
  const readings = measures.measure(processes, 3_000, [10], CORES);

  // Then
  // 0.5 + 0.25 + 0.25 = 1 s of CPU, over 2 s of 4 cores, is 12.5%.
  assert.deepEqual(readings, [{ pid: 10, processes: 3, cpu: 12.5, memory: 150 }]);
});

test('a process started since the last reading counts all the CPU time it has used', () => {
  // Given
  const measures = measuring();

  // When
  const processes = [listed(10, 1, 1), listed(11, 10, 1), listed(12, 10, 1), listed(13, 12, 2)];
  const readings = measures.measure(processes, 3_000, [10], CORES);

  // Then
  assert.deepEqual(readings, [{ pid: 10, processes: 4, cpu: 25, memory: 0 }]);
});

test("what runs apart from a claude isn't counted, such as a process whose parent has ended", () => {
  // Given
  const measures = measuring();

  // When
  // 12 has ended, and 13, which it started, runs on apart from claude.
  const processes = [listed(10, 1, 1), listed(11, 10, 1), listed(13, 0, 4)];
  const readings = measures.measure(processes, 3_000, [10], CORES);

  // Then
  assert.deepEqual(readings, [{ pid: 10, processes: 2, cpu: 0, memory: 0 }]);
});

test('a claude that has ended is left out', () => {
  // Given
  const measures = measuring();

  // When
  const processes = [listed(10, 1, 1), listed(11, 10, 1), listed(12, 10, 1)];
  const readings = measures.measure(processes, 3_000, [10, 50], CORES);

  // Then
  assert.deepEqual(
    readings?.map((each) => each.pid),
    [10],
  );
});

test('it has a reading since a time that was taken then or later, until that is forgotten', () => {
  // Given
  const measures = new ClaudeProcessMeasures();

  // When
  const found = [measures.hasReadingSince(0)];
  measures.measure([listed(10, 1, 5)], 1_000, [10], CORES);
  found.push(measures.hasReadingSince(1_000), measures.hasReadingSince(1_001));
  measures.forget();
  found.push(measures.hasReadingSince(0));

  // Then
  assert.deepEqual(found, [false, true, false, false]);
});

test('once forgotten, the next reading starts measuring again', () => {
  // Given
  const measures = measuring();
  measures.forget();

  // When
  const readings = measures.measure([listed(10, 1, 2)], 3_000, [10], CORES);

  // Then
  assert.equal(readings, undefined);
});
